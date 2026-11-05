import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

interface PasskeyKey {
  key: CryptoKey;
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

export const usePasskeyRequired = () => {
  const { passkeyKey } = useKey();

  if (passkeyKey === null) {
    throw Error(
      "usePasskeyRequiredはAuthRequiredProvide内部で使用してください",
    );
  }

  return { passkeyKey };
};

export const usePasskeyEncryption = () => {
  const { passkeyKey } = usePasskeyRequired();

  const encryptByPasskeyKey = useCallback(
    async (data: ArrayBuffer) => {
      return await crypto.subtle.encrypt("AES-GCM", passkeyKey.key, data);
    },
    [passkeyKey],
  );

  const decryptByPasskeyKey = useCallback(
    async (encData: ArrayBuffer) => {
      return await crypto.subtle.decrypt("AES-GCM", passkeyKey.key, encData);
    },
    [passkeyKey],
  );

  return { encryptByPasskeyKey, decryptByPasskeyKey };
};
