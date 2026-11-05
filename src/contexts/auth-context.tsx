import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLogin } from "@/hooks/auth-hooks";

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
  const loginInProgress = useRef(false);

  useEffect(() => {
    if (authData === null && !loginInProgress.current) {
      loginInProgress.current = true;
      login().finally(() => {
        loginInProgress.current = false;
        console.log("logged in");
      });
    }
  }, [login, authData]);

  if (authData === null) {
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
