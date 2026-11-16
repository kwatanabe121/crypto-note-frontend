import { Box } from "@mui/material";
import { useSnackbar } from "notistack";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useLoading } from "@/contexts/loading-context";
import { useVaultEncryption } from "@/contexts/vault-context";
import type { NodeData } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { TextEditor } from "./text-editor";

interface NodeEditorProps {
  nodeData: NodeData;
  refreshNodeData: () => Promise<void>;
}

export const NodeEditor = ({ nodeData, refreshNodeData }: NodeEditorProps) => {
  const navigate = useNavigate();
  const { getNodeContentPayload, postAddNewRevision } = useVaultApi();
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
        await postAddNewRevision({
          json: {
            nodeId: nodeData.nodeId,
            vaultKeyId: vaultKeyData.vaultKeyId,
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
