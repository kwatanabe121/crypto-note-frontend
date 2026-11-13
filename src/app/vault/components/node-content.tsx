import { useSnackbar } from "notistack";
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useLoading } from "@/contexts/loading-context";
import type { NodeData } from "@/core/data/node";
import { useVaultApi } from "@/hooks/api-hooks";
import { useNodeDataConversion } from "@/hooks/node-hooks";
import { NodeEditor } from "./node-editor";
import { VaultExplorer } from "./vault-explorer";

interface NodeContentProps {
  key: string;
  vaultId: string;
  nodeId: string;
}

export const NodeContent = ({ vaultId, nodeId }: NodeContentProps) => {
  const navigate = useNavigate();
  const [nodeDataState, setNodeDataState] = useState<NodeData | null>(null);
  const { getNode } = useVaultApi();
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const nodeData = nodeDataState;

  const { latestNodeRevisionToNodeData } = useNodeDataConversion(vaultId);

  const refreshNodeData = useCallback(async () => {
    await withLoading(async () => {
      try {
        const res = await getNode({ nodeId });
        setNodeDataState(await latestNodeRevisionToNodeData(res.data));
      } catch {
        enqueueSnackbar({
          message: "データの取得に失敗しました",
          variant: "error",
        });
        navigate(`/vault/${vaultId}`);
      }
    });
  }, [
    getNode,
    latestNodeRevisionToNodeData,
    vaultId,
    nodeId,
    withLoading,
    enqueueSnackbar,
    navigate,
  ]);

  useEffect(() => {
    (async () => {
      if (nodeData !== null) {
        return;
      }

      await refreshNodeData();
    })();
  }, [nodeData, refreshNodeData]);

  if (nodeData === null) {
    return null;
  }

  if (nodeData.vaultId !== vaultId || nodeData.nodeId !== nodeId) {
    return <Navigate to={"/vault"} />;
  }

  if (nodeData.kind === "directory") {
    return <VaultExplorer vaultId={vaultId} nodeData={nodeData} />;
  } else if (nodeData.kind === "file") {
    return <NodeEditor nodeData={nodeData} refreshNodeData={refreshNodeData} />;
  }
};
