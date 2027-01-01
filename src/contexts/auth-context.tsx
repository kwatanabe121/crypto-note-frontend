import { useSnackbar } from "notistack";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router";
import { decodeBase64, encodeBase64 } from "@/core/crypto/base64";
import { useKeyApi } from "@/hooks/api-hooks";
import { useLogin } from "@/hooks/auth-hooks";
import { useKey, usePasskeyEncryption } from "./key-context";
import { useLoading } from "./loading-context";

interface AuthData {
  userId: string;
  passkeyId: string;
  passkeyCredId: ArrayBuffer;
}

interface AuthContextType {
  authData: AuthData | null;
  setAuthData: (authData: AuthData | null) => void;
  clearAuthData: () => void;
  isLoggingIn: RefObject<boolean>;
  isLoggingOut: RefObject<boolean>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [authData, setAuthData] = useState<AuthData | null>(null);
  const isLoggingIn = useRef(false);
  const isLoggingOut = useRef(false);

  const value: AuthContextType = {
    authData,
    setAuthData,
    clearAuthData: () => {
      setAuthData(null);
    },
    isLoggingIn,
    isLoggingOut,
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
  const navigate = useNavigate();
  const { authData, isLoggingOut } = useAuth();
  const { login } = useLogin();
  const { getUserMasterKeyWrap } = useKeyApi();
  const { passkeyKey, userMasterKey, setUserMasterKey } = useKey();
  const { decryptByPasskeyKey } = usePasskeyEncryption();
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  // 認証情報、パスキー導出鍵がない場合はログイン処理が必要
  const needLogin = authData === null || passkeyKey === null;

  useEffect(() => {
    if (needLogin && !isLoggingOut.current) {
      withLoading(async () => {
        try {
          await login();
        } catch {
          enqueueSnackbar({
            message: "ログインに失敗しました",
            variant: "error",
          });
          navigate("/authentication-failed");
        }
      });
    }
  }, [login, needLogin, withLoading, navigate, enqueueSnackbar, isLoggingOut]);

  useEffect(() => {
    if (userMasterKey === null && passkeyKey !== null) {
      withLoading(async () => {
        try {
          // ユーザマスターキー取得API実行
          const passkeyCredId = encodeBase64(passkeyKey.passkeyCredId);
          const res = await getUserMasterKeyWrap({ passkeyCredId });

          // パスキー鍵で復号しコンテキストに登録
          const userMasterKeyWrap = decodeBase64(res.data.keyWrap);
          const userMasterKeyRaw = await decryptByPasskeyKey(userMasterKeyWrap);
          const userMasterKey = await crypto.subtle.importKey(
            "raw",
            userMasterKeyRaw,
            "AES-GCM",
            true,
            ["encrypt", "decrypt"],
          );
          setUserMasterKey({
            key: userMasterKey,
            userMasterKeyId: res.data.userMasterKeyId,
          });
        } catch {
          enqueueSnackbar({
            message: "ユーザマスター鍵の取得に失敗しました",
            variant: "error",
          });
          navigate("/authentication-failed");
        }
      });
    }
  }, [
    passkeyKey,
    userMasterKey,
    setUserMasterKey,
    decryptByPasskeyKey,
    getUserMasterKeyWrap,
    withLoading,
    enqueueSnackbar,
    navigate,
  ]);

  if (needLogin || userMasterKey === null) {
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
