import { Box } from "@mui/material";
import { useEffect } from "react";
import { Link } from "react-router";
import type { GetVaultResponse } from "@/api/vault-dto";
import { useGetVaultData, useVault } from "@/contexts/vault-context";

interface VaultItemProps {
  key: string;
  vaultData: GetVaultResponse;
}

export const VaultItem = ({ vaultData }: VaultItemProps) => {
  const { vaultKeyDataMap } = useVault();
  const { getAndSetVaultKeyData } = useGetVaultData();

  const vaultKeyData = vaultKeyDataMap.get(vaultData.currentVaultKeyId);

  useEffect(() => {
    if (!vaultKeyData) {
      getAndSetVaultKeyData(vaultData.currentVaultKeyId);
    }
  }, [vaultKeyData, vaultData, getAndSetVaultKeyData]);

  return (
    <Box>
      {vaultKeyData ? (
        <Link to={`/vault/${vaultData.id}`}>{vaultKeyData.vaultName}</Link>
      ) : (
        "loading..."
      )}
    </Box>
  );
};
