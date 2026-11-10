import { Box } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useVaultEncryption } from "@/contexts/vault-context";
import type { NodeData } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { TextEditor } from "./text-editor";

interface NodeEditorProps {
  nodeData: NodeData;
}

export const NodeEditor = ({ nodeData }: NodeEditorProps) => {
  const { getNodeContentPayload, postAddNewRevision } = useVaultApi();
  const {
    decryptChunkedDataByVaultKey,
    chunkAndEncryptByVaultKey,
    vaultKeyData,
  } = useVaultEncryption(nodeData.vaultId);
  const [payload, setPayload] = useState<ArrayBuffer | null>(null);

  const refresh = useCallback(async () => {
    const res = await getNodeContentPayload({
      nodeId: nodeData.nodeId,
      serialNumber: nodeData.serialNumber,
      vaultKeyId: nodeData.vaultKeyId,
    });
    setPayload(await decryptChunkedDataByVaultKey(res.data));
  }, [decryptChunkedDataByVaultKey, getNodeContentPayload, nodeData]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onSave = async (data: ArrayBuffer) => {
    const content = await chunkAndEncryptByVaultKey(data);
    await postAddNewRevision({
      json: { nodeId: nodeData.nodeId, vaultKeyId: vaultKeyData.vaultKeyId },
      content,
    });
    await refresh();
  };

  if (payload === null) {
    return null;
  }

  return (
    <Box>
      <Link
        to={
          nodeData.parentId
            ? `/vault/${nodeData.vaultId}/node/${nodeData.parentId}`
            : `/vault/${nodeData.vaultId}`
        }
      >
        フォルダへ移動
      </Link>
      <TextEditor payload={payload} onSave={onSave} />
    </Box>
  );
};
