import { createContext, type ReactNode, useContext, useState } from "react";

interface PasskeyKey {
  key: CryptoKey;
  passkeyId: string;
  passkeyCredId: ArrayBuffer;
}

interface KeyContextType {
  passkeyKey: PasskeyKey | null;
  setPasskeyKey: (passkeyKey: PasskeyKey | null) => void;
}

const KeyContext = createContext<KeyContextType | null>(null);

export const KeyContextProvider = ({ children }: { children: ReactNode }) => {
  const [passkeyKey, setPasskeyKey] = useState<PasskeyKey | null>(null);

  const value: KeyContextType = {
    passkeyKey,
    setPasskeyKey,
  };

  return <KeyContext value={value}>{children}</KeyContext>;
};

export const useKey = () => {
  const context = useContext(KeyContext);

  if (context === null) {
    throw Error("useKeyはKeyContextProviderの中で使用してください");
  }

  return context;
};
