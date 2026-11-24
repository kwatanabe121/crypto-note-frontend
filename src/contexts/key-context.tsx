import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { decrypt, encrypt } from "@/core/crypto/encryption";

interface PasskeyKey {
  key: CryptoKey;
  passkeyCredId: ArrayBuffer;
}

interface UserMasterKey {
  key: CryptoKey;
  userMasterKeyId: string;
}

interface KeyContextType {
  getPasskeyKey: () => PasskeyKey | null;
  setPasskeyKey: (key: PasskeyKey | null) => void;
  passkeyKey: PasskeyKey | null;

  getUserMasterKey: () => UserMasterKey | null;
  setUserMasterKey: (key: UserMasterKey | null) => void;
  userMasterKey: UserMasterKey | null;

  clearKey: () => void;
}

const KeyContext = createContext<KeyContextType | null>(null);

export const KeyContextProvider = ({ children }: { children: ReactNode }) => {
  const passkey = useRef<PasskeyKey | null>(null);
  const [passkeyState, setPasskeyState] = useState<PasskeyKey | null>(null);
  const userMasterKey = useRef<UserMasterKey | null>(null);
  const [userMasterKeyState, setUserMasterKeyState] =
    useState<UserMasterKey | null>(null);

  const value: KeyContextType = {
    getPasskeyKey: useCallback(() => passkey.current, []),
    setPasskeyKey: useCallback((key: PasskeyKey | null) => {
      passkey.current = key;
      setPasskeyState(key);
    }, []),
    passkeyKey: passkeyState,

    getUserMasterKey: useCallback(() => userMasterKey.current, []),
    setUserMasterKey: useCallback((key: UserMasterKey | null) => {
      userMasterKey.current = key;
      setUserMasterKeyState(key);
    }, []),
    userMasterKey: userMasterKeyState,

    clearKey: useCallback(() => {
      passkey.current = null;
      setPasskeyState(null);
      userMasterKey.current = null;
      setUserMasterKeyState(null);
    }, []),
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

      return await encrypt(data, passkeyKey.key);
    },
    [getPasskeyKey],
  );

  const decryptByPasskeyKey = useCallback(
    async (data: ArrayBuffer) => {
      const passkeyKey = getPasskeyKey();
      if (passkeyKey === null) {
        throw Error("passkey-key not set.");
      }

      return await decrypt(data, passkeyKey.key);
    },
    [getPasskeyKey],
  );

  return { encryptByPasskeyKey, decryptByPasskeyKey };
};

export const useUserMasterKeyRequired = () => {
  const { userMasterKey } = useKey();

  if (userMasterKey === null) {
    throw Error(
      "useUserMasterKeyRequiredはAuthRequiredProviderの内部で実行してください",
    );
  }

  return { userMasterKey };
};

export const useUserMasterKeyEncryption = () => {
  const { getUserMasterKey } = useKey();

  const encryptByUserMasterKey = useCallback(
    async (data: ArrayBuffer) => {
      const userMasterKey = getUserMasterKey();
      if (userMasterKey === null) {
        throw Error("user-master-key not set");
      }

      return await encrypt(data, userMasterKey.key);
    },
    [getUserMasterKey],
  );

  const decryptByUserMasterKey = useCallback(
    async (data: ArrayBuffer) => {
      const userMasterKey = getUserMasterKey();
      if (userMasterKey === null) {
        throw Error("user-master-key not set");
      }

      return await decrypt(data, userMasterKey.key);
    },
    [getUserMasterKey],
  );

  return { encryptByUserMasterKey, decryptByUserMasterKey };
};
