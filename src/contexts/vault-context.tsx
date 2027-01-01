import { useSnackbar } from "notistack";
import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router";
import type { GetVaultResponse } from "@/api/vault-dto";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { decrypt, encrypt } from "@/core/crypto/encryption";
import {
  concatChunks,
  deserializeChunks,
  equalArrayBuffer,
  type HeaderChunkTypeV0,
  serializeChunks,
  toChunks,
  u64NumberToUint8Array,
} from "@/core/data/chunk";
import { useKeyApi, useVaultApi } from "@/hooks/api-hooks";
import {
  useUserMasterKeyEncryption,
  useUserMasterKeyRequired,
} from "./key-context";
import { useLoading } from "./loading-context";

type VaultData = GetVaultResponse;

interface VaultKeyData {
  vaultKeyId: string;
  key: CryptoKey;
  vaultName: string;
  signKeySeed: ArrayBuffer;
}

interface VaultContextType {
  vaultDataMap: Map<string, VaultData>;
  setVaultDataMap: Dispatch<SetStateAction<Map<string, VaultData>>>;

  vaultKeyDataMap: Map<string, VaultKeyData>;
  setVaultKeyDataMap: Dispatch<SetStateAction<Map<string, VaultKeyData>>>;

  clearVault: () => void;
}

const VaultContext = createContext<VaultContextType | null>(null);

export const VaultContextProvider = ({ children }: { children: ReactNode }) => {
  const [vaultDataMap, setVaultDataMap] = useState<Map<string, VaultData>>(
    new Map(),
  );
  const [vaultKeyDataMap, setVaultKeyDataMap] = useState<
    Map<string, VaultKeyData>
  >(new Map());

  const value: VaultContextType = {
    vaultDataMap,
    setVaultDataMap,
    vaultKeyDataMap,
    setVaultKeyDataMap,
    clearVault: () => {
      setVaultDataMap(new Map());
      setVaultKeyDataMap(new Map());
    },
  };

  return <VaultContext value={value}>{children}</VaultContext>;
};

export const useVault = () => {
  const context = useContext(VaultContext);

  if (context === null) {
    throw Error("useVaultはVaultContextProviderの中で使用してください");
  }

  return context;
};

export const useGetVaultData = () => {
  const { setVaultDataMap, setVaultKeyDataMap } = useVault();
  const { decryptByUserMasterKey } = useUserMasterKeyEncryption();
  const { userMasterKey } = useUserMasterKeyRequired();
  const { getVaultKeyWrap } = useKeyApi();
  const { getVault, getVaultList } = useVaultApi();

  const getAndSetVaultDataList = useCallback(async () => {
    const res = await getVaultList({});
    const newMap = new Map();
    res.data.forEach((vaultResponse) => {
      newMap.set(vaultResponse.id, vaultResponse);
    });
    setVaultDataMap(newMap);
  }, [setVaultDataMap, getVaultList]);

  const getAndSetVaultData = useCallback(
    async (vaultId: string) => {
      const res = await getVault({ vaultId });
      setVaultDataMap((prev) => {
        const newMap = new Map(prev);
        newMap.set(res.data.id, res.data);
        return newMap;
      });
    },
    [setVaultDataMap, getVault],
  );

  const getAndSetVaultKeyData = useCallback(
    async (vaultKeyId: string) => {
      // 保管庫鍵取得API実行
      const res = await getVaultKeyWrap({
        vaultKeyId,
      });

      // ユーザマスターキー照合
      if (res.data.wrapperUserMasterKeyId !== userMasterKey.userMasterKeyId) {
        return;
      }

      // 保管庫鍵のラップを解除
      const keyWrap = decodeBase64(res.data.keyWrap);
      const vaultKeyRaw = await decryptByUserMasterKey(keyWrap);
      const vaultKey = await crypto.subtle.importKey(
        "raw",
        vaultKeyRaw,
        "AES-GCM",
        false,
        ["encrypt", "decrypt"],
      );

      // 保管庫名取得
      const encVaultName = decodeBase64(res.data.vaultName);
      const vaultNameBuffer = await decrypt(encVaultName, vaultKey);
      const vaultName = new TextDecoder().decode(vaultNameBuffer);

      // 署名鍵シード取得
      const signKeySeedWrap = decodeBase64(res.data.signKeySeedWrap);
      const signKeySeed = await decrypt(signKeySeedWrap, vaultKey);

      // 保管庫鍵情報をセット
      setVaultKeyDataMap((prev) => {
        const newMap = new Map(prev);
        newMap.set(res.data.vaultKeyId, {
          vaultKeyId: res.data.vaultKeyId,
          key: vaultKey,
          vaultName,
          signKeySeed,
        });
        return newMap;
      });
    },
    [
      decryptByUserMasterKey,
      setVaultKeyDataMap,
      userMasterKey,
      getVaultKeyWrap,
    ],
  );

  return { getAndSetVaultDataList, getAndSetVaultKeyData, getAndSetVaultData };
};

export const VaultDataProvider = ({
  vaultId,
  children,
}: {
  vaultId: string;
  children: ReactNode;
}) => {
  const navigate = useNavigate();
  const { vaultDataMap, vaultKeyDataMap } = useVault();
  const { enqueueSnackbar } = useSnackbar();
  const { withLoading } = useLoading();

  const vaultData = vaultDataMap.get(vaultId);
  const currentVaultKeyData = vaultData
    ? vaultKeyDataMap.get(vaultData.currentVaultKeyId)
    : undefined;

  const { getAndSetVaultData, getAndSetVaultKeyData } = useGetVaultData();

  useEffect(() => {
    (async () => {
      if (vaultData === undefined) {
        await withLoading(async () => {
          try {
            await getAndSetVaultData(vaultId);
          } catch {
            enqueueSnackbar({
              message: "保管庫情報の取得に失敗しました",
              variant: "error",
            });
            navigate("/authentication-failed");
          }
        });
      } else if (currentVaultKeyData === undefined) {
        await withLoading(async () => {
          try {
            await getAndSetVaultKeyData(vaultData.currentVaultKeyId);
          } catch {
            enqueueSnackbar({
              message: "保管庫鍵の取得に失敗しました",
              variant: "error",
            });
            navigate("/authentication-failed");
          }
        });
      }
    })();
  }, [
    getAndSetVaultData,
    getAndSetVaultKeyData,
    vaultData,
    currentVaultKeyData,
    vaultId,
    withLoading,
    enqueueSnackbar,
    navigate,
  ]);

  if (vaultData === undefined || currentVaultKeyData === undefined) {
    return null;
  }

  return <>{children}</>;
};

export const useVaultDataRequired = (vaultId: string) => {
  const { vaultDataMap, vaultKeyDataMap } = useVault();
  const vaultData = vaultDataMap.get(vaultId);
  const vaultKeyData = vaultData
    ? vaultKeyDataMap.get(vaultData.currentVaultKeyId)
    : undefined;

  if (vaultData === undefined || vaultKeyData === undefined) {
    throw Error("useVaultEncryptionはVaultDataProviderの中で使用してください");
  }

  return { vaultData, vaultKeyData };
};

export const useVaultEncryption = (vaultId: string) => {
  const { vaultKeyData } = useVaultDataRequired(vaultId);

  const encryptByVaultKey = useCallback(
    async (data: ArrayBuffer) => {
      return await encrypt(data, vaultKeyData.key);
    },
    [vaultKeyData],
  );

  const decryptByVaultKey = useCallback(
    async (data: ArrayBuffer) => {
      return await decrypt(data, vaultKeyData.key);
    },
    [vaultKeyData],
  );

  const chunkAndEncryptByVaultKey = useCallback(
    async (data: ArrayBuffer) => {
      const chunks = toChunks(data);

      const dataId = crypto.getRandomValues(new Uint8Array(32));
      const header = JSON.stringify({
        version: 0,
        chunkNum: chunks.length,
        dataIdBase64: encodeBase64(dataId.buffer),
      } satisfies HeaderChunkTypeV0);
      const headerChunk = await encryptByVaultKey(
        new TextEncoder().encode(header).buffer,
      );

      const encChunks = await Promise.all(
        chunks.map(async (chunk, i) => {
          const chunkWithMetadata = new Uint8Array(chunk.byteLength + 40);
          chunkWithMetadata.set(dataId, 0);
          chunkWithMetadata.set(u64NumberToUint8Array(i), 32);
          chunkWithMetadata.set(new Uint8Array(chunk), 40);
          return await encryptByVaultKey(chunkWithMetadata.buffer);
        }),
      );

      return serializeChunks([headerChunk, ...encChunks]);
    },
    [encryptByVaultKey],
  );

  const decryptChunkedDataByVaultKey = useCallback(
    async (data: ArrayBuffer) => {
      const encChunks = deserializeChunks(data);

      const header = JSON.parse(
        new TextDecoder().decode(await decryptByVaultKey(encChunks[0])),
      ) as HeaderChunkTypeV0;

      if (encChunks.length !== header.chunkNum + 1) {
        throw Error("不正なデータを検知しました");
      }

      const dataId = decodeBase64(header.dataIdBase64);

      const array = await Promise.all(
        encChunks.slice(1).map(async (encChunk, idx) => {
          const chunkWithMetadata = await decryptByVaultKey(encChunk);
          const headerDataId = chunkWithMetadata.slice(0, 32);
          const headerIdx = Number(
            new DataView(chunkWithMetadata, 32, 8).getBigUint64(0, false),
          );
          if (!equalArrayBuffer(headerDataId, dataId) || headerIdx !== idx) {
            throw Error("不正なデータを検知しました");
          }

          return chunkWithMetadata.slice(40);
        }),
      );
      return concatChunks(array);
    },
    [decryptByVaultKey],
  );

  return {
    encryptByVaultKey,
    decryptByVaultKey,
    chunkAndEncryptByVaultKey,
    decryptChunkedDataByVaultKey,
    vaultKeyData,
  };
};
