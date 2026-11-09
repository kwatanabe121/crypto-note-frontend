import { Link, Navigate, Outlet, useParams } from "react-router";
import { VaultDataProvider } from "@/contexts/vault-context";

export const VaultContentLayout = () => {
  const { vaultId } = useParams();

  if (!vaultId) {
    return <Navigate to="/vault" />;
  }

  return (
    <VaultDataProvider vaultId={vaultId}>
      <Outlet />
    </VaultDataProvider>
  );
};
