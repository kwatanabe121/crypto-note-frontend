import { useCallback, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router";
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
  const [nodeDataState, setNodeDataState] = useState<NodeData | null>(null);
  const { getNode } = useVaultApi();

  const location = useLocation();
  const nodeDataFromLocation = location.state?.nodeData as NodeData | undefined;

  const nodeData = nodeDataState ?? nodeDataFromLocation ?? null;

  const { latestNodeRevisionToNodeData } = useNodeDataConversion(vaultId);

  const refreshNodeData = useCallback(async () => {
    const res = await getNode({ nodeId });
    setNodeDataState(await latestNodeRevisionToNodeData(res.data));
  }, [getNode, latestNodeRevisionToNodeData, nodeId]);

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
