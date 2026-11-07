import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useContext,
  useState,
} from "react";
import type { VaultResponse } from "@/api/vault-dto";

interface VaultKeyData {
  vaultKeyId: string;
  key: CryptoKey;
  vaultName: string;
}

interface VaultContextType {
  vaultDataMap: Map<string, VaultResponse>;
  setVaultDataMap: Dispatch<SetStateAction<Map<string, VaultResponse>>>;

  vaultKeyDataMap: Map<string, VaultKeyData>;
  setVaultKeyDataMap: Dispatch<SetStateAction<Map<string, VaultKeyData>>>;
}

const VaultContext = createContext<VaultContextType | null>(null);

export const VaultContextProvider = ({ children }: { children: ReactNode }) => {
  const [vaultDataMap, setVaultDataMap] = useState<Map<string, VaultResponse>>(
    new Map(),
  );
  const [vaultKeyDataMap, setVaultKeyDataMap] = useState<
    Map<string, VaultKeyData>
  >(new Map());

  const value: VaultContextType = {
    vaultDataMap,
    setVaultDataMap,
    vaultKeyDataMap,
    setVaultKeyDataMap,
  };

  return <VaultContext value={value}>{children}</VaultContext>;
};

export const useVault = () => {
  const context = useContext(VaultContext);

  if (context === null) {
    throw Error("useVaultはVaultContextProviderの中で使用してください");
  }

  return context;
};
