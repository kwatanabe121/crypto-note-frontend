import { Box } from "@mui/material";
import sodium from "libsodium-wrappers";
import { useSnackbar } from "notistack";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { parse } from "uuid";
import { useLoading } from "@/contexts/loading-context";
import { useVaultEncryption } from "@/contexts/vault-context";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { hash } from "@/core/crypto/hash";
import { concatChunks } from "@/core/data/chunk";
import type { NodeData } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { TextEditor } from "./text-editor";

interface NodeEditorProps {
  nodeData: NodeData;
  refreshNodeData: () => Promise<void>;
}

export const NodeEditor = ({ nodeData, refreshNodeData }: NodeEditorProps) => {
  const navigate = useNavigate();
  const { getNodeContentPayload, postAddNewRevision, postRequestChallenge } =
    useVaultApi();
  const {
    decryptChunkedDataByVaultKey,
    chunkAndEncryptByVaultKey,
    vaultKeyData,
  } = useVaultEncryption(nodeData.vaultId);
  const { withLoading } = useLoading();
  const [payload, setPayload] = useState<ArrayBuffer | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const refresh = useCallback(async () => {
    await withLoading(async () => {
      try {
        const res = await getNodeContentPayload({
          nodeId: nodeData.nodeId,
          serialNumber: nodeData.serialNumber,
          vaultKeyId: nodeData.vaultKeyId,
        });
        setPayload(await decryptChunkedDataByVaultKey(res.data));
      } catch (error) {
        console.log(error);
        enqueueSnackbar({
          message: "データの取得に失敗しました",
          variant: "error",
        });
        navigate(
          nodeData.parentId
            ? `/vault/${nodeData.vaultId}/node/${nodeData.parentId}`
            : `/vault/${nodeData.vaultId}`,
        );
      }
    });
  }, [
    decryptChunkedDataByVaultKey,
    getNodeContentPayload,
    nodeData,
    withLoading,
    enqueueSnackbar,
    navigate,
  ]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onSave = async (data: ArrayBuffer) => {
    await withLoading(async () => {
      try {
        const content = await chunkAndEncryptByVaultKey(data);

        // 署名生成
        await sodium.ready;
        const { privateKey } = sodium.crypto_sign_seed_keypair(
          new Uint8Array(vaultKeyData.signKeySeed),
        );
        const challenge = await postRequestChallenge({});
        const message = concatChunks([
          decodeBase64(challenge.data.challengeBase64),
          parse(nodeData.nodeId).buffer,
          new TextEncoder().encode("content").buffer,
          await hash(content),
        ]);
        const sign = sodium.crypto_sign_detached(
          new Uint8Array(message),
          privateKey,
        );

        // 保存実行
        await postAddNewRevision({
          json: {
            nodeId: nodeData.nodeId,
            vaultKeyId: vaultKeyData.vaultKeyId,
            challengeId: challenge.data.challengeId,
            signBase64: encodeBase64(new Uint8Array(sign).buffer),
          },
          content,
        });
        enqueueSnackbar({ message: "保存しました", variant: "success" });
        await refreshNodeData();
      } catch {
        enqueueSnackbar({ message: "保存に失敗しました", variant: "error" });
      }
    });
  };

  if (payload === null) {
    return null;
  }

  return (
    <Box className="flex flex-1 min-h-0 flex-col gap-2">
      <Link
        to={
          nodeData.parentId
            ? `/vault/${nodeData.vaultId}/node/${nodeData.parentId}`
            : `/vault/${nodeData.vaultId}`
        }
      >
        フォルダへ移動
      </Link>
      <Box>{nodeData.metadata?.name ?? nodeData.nodeId}</Box>
      <TextEditor payload={payload} onSave={onSave} />
    </Box>
  );
};
