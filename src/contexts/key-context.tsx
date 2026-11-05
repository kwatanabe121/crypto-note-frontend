import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
} from "react";

interface PasskeyKey {
  key: CryptoKey;
  passkeyCredId: ArrayBuffer;
}

interface UserMasterKey {
  key: CryptoKey;
}

interface KeyContextType {
  getPasskeyKey: () => PasskeyKey | null;
  setPasskeyKey: (key: PasskeyKey | null) => void;

  getUserMasterKey: () => UserMasterKey | null;
  setUserMasterKey: (key: UserMasterKey | null) => void;
}

const KeyContext = createContext<KeyContextType | null>(null);

export const KeyContextProvider = ({ children }: { children: ReactNode }) => {
  const passkey = useRef<PasskeyKey | null>(null);
  const userMasterKey = useRef<UserMasterKey | null>(null);

  const value: KeyContextType = {
    getPasskeyKey: () => passkey.current,
    setPasskeyKey: (key: PasskeyKey | null) => {
      passkey.current = key;
    },

    getUserMasterKey: () => userMasterKey.current,
    setUserMasterKey: (key: UserMasterKey | null) => {
      userMasterKey.current = key;
    },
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
  const { getPasskeyKey } = useKey();

  if (getPasskeyKey() === null) {
    throw Error(
      "usePasskeyRequiredはAuthRequiredProvide内部で使用してください",
    );
  }

  return { passkeyKey: getPasskeyKey() };
};

export const usePasskeyEncryption = () => {
  const { getPasskeyKey } = useKey();

  const encryptByPasskeyKey = useCallback(
    async (data: ArrayBuffer) => {
      const passkeyKey = getPasskeyKey();
      if (passkeyKey === null) {
        throw Error("passkey-key not set.");
      }
      return await crypto.subtle.encrypt("AES-GCM", passkeyKey.key, data);
    },
    [getPasskeyKey],
  );

  const decryptByPasskeyKey = useCallback(
    async (encData: ArrayBuffer) => {
      const passkeyKey = getPasskeyKey();
      if (passkeyKey === null) {
        throw Error("passkey-key not set.");
      }
      return await crypto.subtle.decrypt("AES-GCM", passkeyKey.key, encData);
    },
    [getPasskeyKey],
  );

  return { encryptByPasskeyKey, decryptByPasskeyKey };
};

export const useUserMasterKeyEncryption = () => {
  const { getUserMasterKey } = useKey();

  const encryptByUserMasterKey = useCallback(
    async (data: ArrayBuffer) => {
      const userMasterKey = getUserMasterKey();
      if (userMasterKey === null) {
        throw Error("user-master-key not set");
      }
      return await crypto.subtle.encrypt("AES-GCM", userMasterKey.key, data);
    },
    [getUserMasterKey],
  );

  const decryptByUserMasterKey = useCallback(
    async (encData: ArrayBuffer) => {
      const userMasterKey = getUserMasterKey();
      if (userMasterKey === null) {
        throw Error("user-master-key not set");
      }
      return await crypto.subtle.decrypt("AES-GCM", userMasterKey.key, encData);
    },
    [getUserMasterKey],
  );

  return { encryptByUserMasterKey, decryptByUserMasterKey };
};
