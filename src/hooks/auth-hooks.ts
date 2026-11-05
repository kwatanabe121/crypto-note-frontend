import axios, { HttpStatusCode } from "axios";
import { useCallback } from "react";
import { useNavigate } from "react-router";
import { postFinishLogin, postStartLogin } from "@/api/authentication-api";
import { deleteSession, getSession } from "@/api/session-api";
import { useAuth } from "@/contexts/auth-context";
import { decodeBase64 } from "@/utility/base64";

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

  const login = useCallback(async () => {
    // チャレンジ発行
    const res = await postStartLogin();
    const option = {
      publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(
        res.data.requestChallengeResponse.publicKey,
      ),
      mediation: res.data.requestChallengeResponse.mediation,
    };

    // パスキーによる署名
    const cred = await navigator.credentials.get(option);
    console.log(cred);
    if (!(cred instanceof PublicKeyCredential)) {
      return;
    }

    // 署名検証
    await postFinishLogin({ token: res.data.token, reg: cred.toJSON() });

    // セッション情報を認証contextに設定
    await getAndSetSession();
  }, [getAndSetSession]);

  return { login };
};

export const useLogout = () => {
  const navigate = useNavigate();
  const { setAuthData } = useAuth();

  const logout = useCallback(async () => {
    setAuthData(null);
    await deleteSession();
    navigate("/");
  }, [setAuthData, navigate]);

  return { logout };
};

/**
 * api呼び出しで認証エラーだった場合に、ログイン実行してapi再呼び出しを行うラッパー関数を提供する
 */
export const useApiCallOrLogin = () => {
  const { login } = useLogin();

  const apiCallOrLogin = useCallback(
    async <Req, Res>(apiCall: (param: Req) => Promise<Res>, req: Req) => {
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
    },
    [login],
  );

  return { apiCallOrLogin };
};
