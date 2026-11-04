import axios, { HttpStatusCode } from "axios";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { api } from "@/api/authentication-api";
import { useLogin } from "@/hooks/auth-hooks";

interface AuthData {
  userId: string;
  passkeyId: string;
  passkeyCredId: ArrayBuffer;
}

interface AuthContextType {
  authData: AuthData | null;
  setAuthData: (authData: AuthData | null) => void;

  loginEmail: string | null;
  setLoginEmail: (loginEmail: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [authData, setAuthData] = useState<AuthData | null>(null);
  const [loginEmail, setLoginEmail] = useState<string | null>(null);

  const value: AuthContextType = {
    authData,
    setAuthData,
    loginEmail,
    setLoginEmail,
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
  const context = useContext(AuthContext);

  if (context === null) {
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
