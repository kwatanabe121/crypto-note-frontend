import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Input,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import type {
  PostAuthenticatePasskeyRegistrationResponseParameter,
  PostStartPasskeyRegistrationResponseParameter,
} from "@/api/user-setting-dto";
import { FormItem } from "@/components/form-item";
import { useUserMasterKeyRequired } from "@/contexts/key-context";
import { useLoading } from "@/contexts/loading-context";
import { encodeBase64 } from "@/core/crypto/base64";
import { encrypt } from "@/core/crypto/encryption";
import { useUserSettingApi } from "@/hooks/api-hooks";
import { useWebAuthnOption } from "@/hooks/key-hooks";

const addNewPasskeySchema = z.object({
  name: z
    .string()
    .min(1, "パスキー名を入力してください")
    .max(255, "255文字以内で入力してください"),
});

type AddNewPasskeySchemaType = z.infer<typeof addNewPasskeySchema>;

type Phase =
  | { type: "start" }
  | {
      type: "authenticate";
      state: PostStartPasskeyRegistrationResponseParameter;
    }
  | {
      type: "finish";
      token: string;
      state: PostAuthenticatePasskeyRegistrationResponseParameter;
    };

export const PasskeySetting = () => {
  const [phase, setPhase] = useState<Phase>({ type: "start" });

  const {
    postFinishPasskeyRegistration,
    postStartPasskeyRegistration,
    postAuthenticatePasskeyRegistration,
  } = useUserSettingApi();
  const { userMasterKey } = useUserMasterKeyRequired();
  const { addPrfExtension, deletePrfExtension, deriveAndSetPasskeyKey } =
    useWebAuthnOption();

  const {
    handleSubmit,
    setValue,
    register,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "" },
    resolver: zodResolver(addNewPasskeySchema),
  });

  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const onClose = useCallback(() => {
    setPhase({ type: "start" });
    setValue("name", "");
  }, [setValue]);

  const onClick = useCallback(async () => {
    try {
      const res = await postStartPasskeyRegistration({});
      setPhase({ type: "authenticate", state: res.data });
    } catch {
      enqueueSnackbar({
        message: "パスキーの登録に失敗しました",
        variant: "error",
      });
    }
  }, [postStartPasskeyRegistration, enqueueSnackbar]);

  const onAuthenticate = useCallback(
    (state: PostStartPasskeyRegistrationResponseParameter) => async () => {
      await withLoading(async () => {
        try {
          // パスキー認証
          const option = {
            publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(
              state.requestChallengeResponse.publicKey,
            ),
          };

          const cred = await navigator.credentials.get(option);
          if (!(cred instanceof PublicKeyCredential)) {
            return;
          }

          // 認証結果をサーバに送信
          const res = await postAuthenticatePasskeyRegistration({
            token: state.token,
            reg: cred.toJSON() as AuthenticationResponseJSON,
          });

          setPhase({ type: "finish", state: res.data, token: state.token });
        } catch {
          enqueueSnackbar({
            message: "パスキー認証に失敗しました",
            variant: "error",
          });
        }
      });
    },
    [withLoading, postAuthenticatePasskeyRegistration, enqueueSnackbar],
  );

  const onClickCreate = useCallback(
    (
      state: PostAuthenticatePasskeyRegistrationResponseParameter,
      token: string,
    ) =>
      async (data: AddNewPasskeySchemaType) => {
        await withLoading(async () => {
          try {
            const option = {
              publicKey: addPrfExtension(
                PublicKeyCredential.parseCreationOptionsFromJSON(
                  state.publicKey,
                ),
              ) as PublicKeyCredentialCreationOptions,
            };

            // パスキー作成
            const cred = await navigator.credentials.create(option);
            if (!(cred instanceof PublicKeyCredential)) return;

            // prf結果抽出とPasskeyKey登録
            const registration = cred.toJSON();
            if (!registration.clientExtensionResults.prf?.results) {
              throw Error("パスキー鍵の取得に失敗しました");
            }
            const [prf, credId, reg] = await deletePrfExtension(registration);
            const passkeyKey = await deriveAndSetPasskeyKey(prf, credId);

            // ユーザマスターキーのラップ
            const userMasterKeyRaw = await crypto.subtle.exportKey(
              "raw",
              userMasterKey.key,
            );
            const keyWrap = await encrypt(userMasterKeyRaw, passkeyKey);
            const keyWrapBase64 = encodeBase64(keyWrap);

            // パスキー名
            const passkeyName = new TextEncoder().encode(data.name).buffer;
            const encryptedPasskeyNameBase64 = encodeBase64(
              await encrypt(passkeyName, userMasterKey.key),
            );

            // パスキーをバックエンドに登録
            await postFinishPasskeyRegistration({
              token,
              reg: reg as RegistrationResponseJSON,
              userMasterKeyId: userMasterKey.userMasterKeyId,
              keyWrap: keyWrapBase64,
              encryptedPasskeyName: encryptedPasskeyNameBase64,
            });

            enqueueSnackbar({
              message: "パスキーの登録が完了しました",
              variant: "success",
            });

            onClose();
          } catch {
            enqueueSnackbar({
              message: "パスキーの登録に失敗しました",
              variant: "error",
            });
          }
        });
      },
    [
      withLoading,
      addPrfExtension,
      deletePrfExtension,
      deriveAndSetPasskeyKey,
      enqueueSnackbar,
      postFinishPasskeyRegistration,
      userMasterKey,
      onClose,
    ],
  );

  return (
    <>
      <Button onClick={onClick} variant="contained">
        新規パスキーを作成
      </Button>

      <Dialog open={phase.type !== "start"} onClose={onClose}>
        {phase.type === "authenticate" && (
          <>
            <DialogTitle>新規パスキー作成：既存パスキーによる認証</DialogTitle>

            <DialogContent>既存パスキーで認証してください</DialogContent>

            <DialogActions>
              <Button
                onClick={onAuthenticate(phase.state)}
                variant="contained"
                color="primary"
              >
                認証
              </Button>
              <Button onClick={onClose} variant="outlined" color="inherit">
                キャンセル
              </Button>
            </DialogActions>
          </>
        )}

        {phase.type === "finish" && (
          <Box
            component={"form"}
            onSubmit={handleSubmit(onClickCreate(phase.state, phase.token))}
          >
            <DialogTitle>新規パスキー作成</DialogTitle>

            <DialogContent>
              <FormItem name="name" label="パスキー名" errorState={errors.name}>
                <Input id="name" {...register("name")} />
              </FormItem>
            </DialogContent>

            <DialogActions>
              <Button type="submit" variant="contained" color="primary">
                作成
              </Button>
              <Button onClick={onClose} variant="outlined" color="inherit">
                キャンセル
              </Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>
    </>
  );
};
