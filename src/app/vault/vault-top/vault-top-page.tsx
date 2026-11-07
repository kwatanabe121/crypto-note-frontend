import { Box } from "@mui/material";
import { Link, Navigate, useParams } from "react-router";
import { VaultExplorer } from "../components/vault-explorer";

export const VaultTopPage = () => {
  const { id } = useParams();

  if (!id) {
    return <Navigate to="/vault" />;
  }

  return (
    <Box>
      <Link to="/vault">保管庫リスト</Link>
      <VaultExplorer vaultId={id} />
    </Box>
  );
};
