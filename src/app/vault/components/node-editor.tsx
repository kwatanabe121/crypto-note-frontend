import { Box } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useVaultEncryption } from "@/contexts/vault-context";
import type { NodeData } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { TextEditor } from "./text-editor";

interface NodeEditorProps {
  nodeData: NodeData;
  refreshNodeData: () => Promise<void>;
}

export const NodeEditor = ({ nodeData, refreshNodeData }: NodeEditorProps) => {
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
    await refreshNodeData();
  };

  if (payload === null) {
    return null;
  }

  return (
    <Box className="flex flex-1 min-h-0 flex-col">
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
