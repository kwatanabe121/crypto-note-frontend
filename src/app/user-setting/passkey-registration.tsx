import { Button } from "@mui/material";
import { useSnackbar } from "notistack";
import { useCallback } from "react";
import { useUserMasterKeyRequired } from "@/contexts/key-context";
import { useLoading } from "@/contexts/loading-context";
import { encodeBase64 } from "@/core/crypto/base64";
import { encrypt } from "@/core/crypto/encryption";
import { useUserSettingApi } from "@/hooks/api-hooks";
import { useWebAuthnOption } from "@/hooks/key-hooks";

export const PasskeySetting = () => {
  const { postFinishPasskeyRegistration, postStartPasskeyRegistration } =
    useUserSettingApi();
  const { userMasterKey } = useUserMasterKeyRequired();
  const { addPrfExtension, deletePrfExtension, deriveAndSetPasskeyKey } =
    useWebAuthnOption();

  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const onClick = useCallback(async () => {
    await withLoading(async () => {
      try {
        // チャレンジ発行
        const res = await postStartPasskeyRegistration({});
        const option = {
          publicKey: addPrfExtension(
            PublicKeyCredential.parseCreationOptionsFromJSON(
              res.data.creationChallengeResponse.publicKey,
            ),
          ) as PublicKeyCredentialCreationOptions,
        };

        // パスキー作成
        const cred = await navigator.credentials.create(option);
        if (!(cred instanceof PublicKeyCredential)) return;

        // prf結果抽出とPasskeyKey登録
        const [prf, credId, reg] = await deletePrfExtension(cred.toJSON());
        const passkeyKey = await deriveAndSetPasskeyKey(prf, credId);

        // ユーザマスターキーのラップ
        const userMasterKeyRaw = await crypto.subtle.exportKey(
          "raw",
          userMasterKey.key,
        );
        const keyWrap = await encrypt(userMasterKeyRaw, passkeyKey);
        const keyWrapBase64 = encodeBase64(keyWrap);

        // パスキー名
        const passkeyName = new TextEncoder().encode("passkey name").buffer;
        const encryptedPasskeyNameBase64 = encodeBase64(
          await encrypt(passkeyName, userMasterKey.key),
        );

        // パスキーをバックエンドに登録
        await postFinishPasskeyRegistration({
          token: res.data.token,
          reg: reg as RegistrationResponseJSON,
          userMasterKeyId: userMasterKey.userMasterKeyId,
          keyWrap: keyWrapBase64,
          encryptedPasskeyName: encryptedPasskeyNameBase64,
        });

        enqueueSnackbar({
          message: "パスキーの登録が完了しました",
          variant: "success",
        });
      } catch {
        enqueueSnackbar({
          message: "パスキーの登録に失敗しました",
          variant: "error",
        });
      }
    });
  }, [
    withLoading,
    postStartPasskeyRegistration,
    addPrfExtension,
    deletePrfExtension,
    deriveAndSetPasskeyKey,
    enqueueSnackbar,
    postFinishPasskeyRegistration,
    userMasterKey,
  ]);

  return (
    <Button onClick={onClick} variant="contained">
      パスキーを作成
    </Button>
  );
};
