import axios, { HttpStatusCode } from "axios";
import { useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { postFinishLogin, postStartLogin } from "@/api/authentication-api";
import { deleteSession, getSession } from "@/api/session-api";
import { useAuth } from "@/contexts/auth-context";
import { useKey } from "@/contexts/key-context";
import { useVault } from "@/contexts/vault-context";
import { decodeBase64 } from "@/core/crypto/base64";
import { useWebAuthnOption } from "./key-hooks";

export const useGetSession = () => {
  const { setAuthData } = useAuth();

  const getAndSetSession = useCallback(async () => {
    const res = await getSession();
    const userId = res.data.userId;
    const passkeyId = res.data.passkeyId;
    const passkeyCredId = decodeBase64(res.data.passkeyCredId);
    setAuthData({ userId, passkeyId, passkeyCredId });
  }, [setAuthData]);

  return { getAndSetSession };
};

export const useLogin = () => {
  const { getAndSetSession } = useGetSession();
  const { addPrfExtension, deletePrfExtension, deriveAndSetPasskeyKey } =
    useWebAuthnOption();
  const isLoggingIn = useRef(false);

  const login = useCallback(async () => {
    if (isLoggingIn.current) {
      return;
    }

    isLoggingIn.current = true;

    try {
      // チャレンジ発行
      const res = await postStartLogin();
      const publicKey = addPrfExtension(
        PublicKeyCredential.parseRequestOptionsFromJSON(
          res.data.requestChallengeResponse.publicKey,
        ),
      );
      const option = {
        publicKey,
        mediation: res.data.requestChallengeResponse.mediation,
      };

      // パスキーによる署名
      const cred = await navigator.credentials.get(option);
      if (!(cred instanceof PublicKeyCredential)) {
        return;
      }

      // prf結果を削除
      const [prf, credId, reg] = await deletePrfExtension(cred.toJSON());

      // 署名検証
      await postFinishLogin({ token: res.data.token, reg });

      // prfからパスキー鍵を導出して登録
      await deriveAndSetPasskeyKey(prf, credId);

      // セッション情報を認証contextに設定
      await getAndSetSession();
    } finally {
      isLoggingIn.current = false;
    }
  }, [
    getAndSetSession,
    addPrfExtension,
    deletePrfExtension,
    deriveAndSetPasskeyKey,
  ]);

  return { login };
};

export const useLogout = () => {
  const navigate = useNavigate();
  const { clearAuthData } = useAuth();
  const { clearKey } = useKey();
  const { clearVault } = useVault();

  const logout = useCallback(async () => {
    clearAuthData();
    clearKey();
    clearVault();

    await deleteSession();
    navigate("/");
  }, [navigate, clearAuthData, clearKey, clearVault]);

  return { logout };
};

/**
 * api呼び出しで認証エラーだった場合に、ログイン実行してapi再呼び出しを行うラッパー関数を提供する
 */
export const useApiCallOrLogin = () => {
  const { login } = useLogin();

  const apiCallOrLogin = useCallback(
    <Req, Res>(apiCall: (param: Req) => Promise<Res>) => {
      return async (req: Req) => {
        try {
          return await apiCall(req);
        } catch (error) {
          if (
            axios.isAxiosError(error) &&
            error.response?.status === HttpStatusCode.Unauthorized
          ) {
            // ログイン後にapiCallを再実行
            await login();
            return await apiCall(req);
          }

          throw error;
        }
      };
    },
    [login],
  );

  return { apiCallOrLogin };
};
