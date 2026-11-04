import { useCallback } from "react";
import { useNavigate } from "react-router";
import { postFinishLogin, postStartLogin } from "@/api/authentication-api";
import { getSession } from "@/api/session-api";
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
  const navigate = useNavigate();
  const { loginEmail } = useAuth();
  const { getAndSetSession } = useGetSession();

  const login = useCallback(
    async (providedLoginEmail?: string) => {
      const email = providedLoginEmail ?? loginEmail;

      // ログイン処理が初の場合はログイン画面に遷移
      if (email === null) {
        navigate("/auth/login");
        return;
      }

      // チャレンジ発行
      const res = await postStartLogin({ email });
      const option = {
        publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(
          res.data.requestChallengeResponse.publicKey,
        ),
        mediation: res.data.requestChallengeResponse.mediation,
      };

      // パスキーによる署名
      const cred = await navigator.credentials.get(option);
      if (!(cred instanceof PublicKeyCredential)) {
        return;
      }

      // 署名検証
      await postFinishLogin({ token: res.data.token, reg: cred.toJSON() });

      // セッション情報を認証contextに設定
      await getAndSetSession();
    },
    [loginEmail, navigate, getAndSetSession],
  );

  return { login };
};
