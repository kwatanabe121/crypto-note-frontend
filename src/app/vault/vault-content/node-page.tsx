import { Navigate, useParams } from "react-router";
import { VaultExplorer } from "../components/vault-explorer";

export const NodePage = () => {
  const { vaultId, nodeId } = useParams();

  if (!vaultId) {
    return <Navigate to="/vault" />;
  }

  if (!nodeId) {
    return <Navigate to={`/vault/${vaultId}`} />;
  }

  return (
    <VaultExplorer
      key={`${vaultId}:${nodeId}`}
      vaultId={vaultId}
      nodeId={nodeId}
    />
  );
};
