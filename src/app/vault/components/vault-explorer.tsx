import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useGetVaultData, useVault } from "@/contexts/vault-context";

interface VaultExplorerProps {
  vaultId: string;
  parentNodeId?: string;
}

export const VaultExplorer = ({ vaultId }: VaultExplorerProps) => {
  const navigate = useNavigate();
  const { vaultDataMap, vaultKeyDataMap } = useVault();
  const { getAndSetVaultData, getAndSetVaultKeyData } = useGetVaultData();

  const vaultData = vaultDataMap.get(vaultId);
  const vaultKeyData = vaultData
    ? vaultKeyDataMap.get(vaultData.currentVaultKeyId)
    : undefined;

  useEffect(() => {
    if (!vaultData) {
      try {
        getAndSetVaultData(vaultId);
      } catch {
        navigate("/vault");
      }
    }

    if (vaultData && !vaultKeyData) {
      try {
        getAndSetVaultKeyData(vaultData.currentVaultKeyId);
      } catch {
        navigate("/vault");
      }
    }
  }, [
    vaultData,
    vaultKeyData,
    vaultId,
    getAndSetVaultData,
    getAndSetVaultKeyData,
    navigate,
  ]);

  return <div>{`${vaultKeyData?.vaultName}`}</div>;
};
