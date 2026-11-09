import { Box } from "@mui/material";
import { Link, Navigate, useParams } from "react-router";
import { VaultDataProvider } from "@/contexts/vault-context";
import { VaultExplorer } from "../components/vault-explorer";

export const VaultTopPage = () => {
  const { id } = useParams();

  if (!id) {
    return <Navigate to="/vault" />;
  }

  return (
    <Box>
      <Link to="/vault">保管庫リスト</Link>
      <VaultDataProvider vaultId={id}>
        <VaultExplorer vaultId={id} />
      </VaultDataProvider>
    </Box>
  );
};
