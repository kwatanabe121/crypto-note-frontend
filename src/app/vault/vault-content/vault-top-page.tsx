import { Box } from "@mui/material";
import { Navigate, useParams } from "react-router";
import { VaultExplorer } from "../components/vault-explorer";

export const VaultTopPage = () => {
  const { vaultId } = useParams();

  if (!vaultId) {
    return <Navigate to="/vault" />;
  }

  return (
    <Box>
      <VaultExplorer key={vaultId} vaultId={vaultId} />
    </Box>
  );
};
