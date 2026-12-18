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

export const PasskeySetting = () => {
  const { postFinishPasskeyRegistration, postStartPasskeyRegistration } =
    useUserSettingApi();
  const { userMasterKey } = useUserMasterKeyRequired();
  const { addPrfExtension, deletePrfExtension, deriveAndSetPasskeyKey } =
    useWebAuthnOption();

  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const [open, setOpen] = useState(false);
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "" },
    resolver: zodResolver(addNewPasskeySchema),
  });

  const onClose = () => {
    setOpen(false);
  };

  const onClick = () => {
    setOpen(true);
  };

  const onClickCreate = useCallback(
    async (data: AddNewPasskeySchemaType) => {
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
          const passkeyName = new TextEncoder().encode(data.name).buffer;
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
    },
    [
      withLoading,
      postStartPasskeyRegistration,
      addPrfExtension,
      deletePrfExtension,
      deriveAndSetPasskeyKey,
      enqueueSnackbar,
      postFinishPasskeyRegistration,
      userMasterKey,
    ],
  );

  return (
    <>
      <Button onClick={onClick} variant="contained">
        新規パスキーを作成
      </Button>

      <Dialog open={open} onClose={onClose}>
        <Box component={"form"} onSubmit={handleSubmit(onClickCreate)}>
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
              閉じる
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
};
