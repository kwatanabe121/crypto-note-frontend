import { Box } from "@mui/material";
import { useEffect } from "react";
import { getVaultKeyWrap } from "@/api/key-api";
import type { VaultResponse } from "@/api/vault-dto";
import {
  useUserMasterKeyEncryption,
  useUserMasterKeyRequired,
} from "@/contexts/key-context";
import { useVault } from "@/contexts/vault-context";
import { decodeBase64 } from "@/utility/base64";
import { decrypt } from "@/utility/encryption";

interface VaultItemProps {
  key: string;
  vaultData: VaultResponse;
}

export const VaultItem = ({ vaultData }: VaultItemProps) => {
  const { userMasterKey } = useUserMasterKeyRequired();
  const { decryptByUserMasterKey } = useUserMasterKeyEncryption();
  const { vaultKeyDataMap, setVaultKeyDataMap } = useVault();

  const vaultKeyData = vaultKeyDataMap.get(vaultData.currentVaultKeyId);

  useEffect(() => {
    (async () => {
      if (!vaultKeyData) {
        // 保管庫鍵取得API実行
        const res = await getVaultKeyWrap({
          vaultKeyId: vaultData.currentVaultKeyId,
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

        // 保管庫鍵情報をセット
        setVaultKeyDataMap((prev) => {
          const newMap = new Map(prev);
          newMap.set(res.data.vaultKeyId, {
            vaultKeyId: res.data.vaultKeyId,
            key: vaultKey,
            vaultName,
          });
          return newMap;
        });
      }
    })();
  }, [
    decryptByUserMasterKey,
    userMasterKey,
    vaultData,
    vaultKeyData,
    setVaultKeyDataMap,
  ]);

  return <Box>{vaultKeyData ? vaultKeyData.vaultName : "loading..."}</Box>;
};
