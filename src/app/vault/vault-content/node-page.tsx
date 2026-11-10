import { Navigate, useParams } from "react-router";
import { NodeContent } from "../components/node-content";

export const NodePage = () => {
  const { vaultId, nodeId } = useParams();

  if (!vaultId) {
    return <Navigate to="/vault" />;
  }

  if (!nodeId) {
    return <Navigate to={`/vault/${vaultId}`} />;
  }

  return (
    <NodeContent
      key={`${vaultId}:${nodeId}`}
      vaultId={vaultId}
      nodeId={nodeId}
    />
  );
};
