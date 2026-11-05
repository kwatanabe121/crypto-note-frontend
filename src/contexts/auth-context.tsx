import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLogin } from "@/hooks/auth-hooks";
import { useKey } from "./key-context";

interface AuthData {
  userId: string;
  passkeyId: string;
  passkeyCredId: ArrayBuffer;
}

interface AuthContextType {
  authData: AuthData | null;
  setAuthData: (authData: AuthData | null) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [authData, setAuthData] = useState<AuthData | null>(null);

  const value: AuthContextType = {
    authData,
    setAuthData,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw Error("useAuthはAuthContextProviderの中で実行してください");
  }

  return context;
};

export const AuthRequiredProvider = ({ children }: { children: ReactNode }) => {
  const { authData } = useAuth();
  const { login } = useLogin();
  const { getPasskeyKey } = useKey();
  const loginInProgress = useRef(false);

  // 認証情報、パスキー導出鍵がない場合はログイン処理が必要
  const needLogin = authData === null || getPasskeyKey() === null;

  useEffect(() => {
    if (needLogin && !loginInProgress.current) {
      loginInProgress.current = true;
      login().finally(() => {
        loginInProgress.current = false;
      });
    }
  }, [login, needLogin]);

  if (needLogin) {
    return null;
  }

  return <>{children}</>;
};

export const useAuthRequired = () => {
  const { authData } = useAuth();

  if (authData === null) {
    throw Error("useAuthRequiredはAuthRequiredProvide内部で使用してください");
  }

  return { authData };
};
