import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Input } from "@mui/material";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router";
import z from "zod";
import {
  getSignupEmail,
  postSignupComplete,
  postVerifyEmail,
} from "@/api/authentication-api";
import { FormItem } from "@/components/form-item";
import { usePasskeyEncryption } from "@/contexts/key-context";
import { useLoading } from "@/contexts/loading-context";
import { encodeBase64 } from "@/core/crypto/base64";
import { useGetSession } from "@/hooks/auth-hooks";
import { useWebAuthnOption } from "@/hooks/key-hooks";
import type { SignupNotificationPageState } from "./signup-notification-page";

const signupFormSchema = z.object({
  token: z.string(),
  email: z.email("メールアドレスを取得できませんでした"),
  userName: z
    .string()
    .max(256, { message: "256文字以内で入力してください" })
    .min(1, { message: "ユーザ名を入力してください" })
    .regex(
      /^[a-zA-Z0-9._]*$/,
      "英大文字、英小文字、数字、アンダースコアで入力してください",
    ),
  displayName: z
    .string()
    .max(256, { message: "256文字以内で入力してください" })
    .min(1, { message: "表示名を入力してください" }),
});

type SignupFormSchemaType = z.infer<typeof signupFormSchema>;

export const SignupFormPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addPrfExtension, deletePrfExtension, deriveAndSetPasskeyKey } =
    useWebAuthnOption();
  const { encryptByPasskeyKey } = usePasskeyEncryption();
  const { withLoading } = useLoading();
  const { getAndSetSession } = useGetSession();

  const token = searchParams.get("token");

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm<SignupFormSchemaType>({
    defaultValues: {
      email: "",
      userName: "",
      displayName: "",
    },
    resolver: zodResolver(signupFormSchema),
  });

  useEffect(() => {
    if (!token) {
      return;
    }

    withLoading(async () => {
      setValue("token", token);
      try {
        const res = await getSignupEmail({ token });
        setValue("email", res.data.email);
      } catch {
        navigate("/auth/signup/notification", {
          state: {
            kind: "failedToGetEmail",
          } satisfies SignupNotificationPageState,
        });
      }
    });
  }, [token, setValue, navigate, withLoading]);

  const onSubmit = async (data: SignupFormSchemaType) => {
    if (!token) return;

    await withLoading(async () => {
      // パスキー作成リクエスト
      const res = await postVerifyEmail(data);
      const option = {
        publicKey: addPrfExtension(
          PublicKeyCredential.parseCreationOptionsFromJSON(res.data.publicKey),
        ) as PublicKeyCredentialCreationOptions,
      };

      // パスキー作成
      const cred = await navigator.credentials.create(option);
      if (!(cred instanceof PublicKeyCredential)) return;

      // prf結果抽出とPasskeyKey登録
      const [prf, credId, reg] = await deletePrfExtension(cred.toJSON());

      // パスキー鍵登録
      await deriveAndSetPasskeyKey(prf, credId);

      // 新規ユーザマスターキー作成
      const userMasterKey = crypto.getRandomValues(new Uint8Array(32)).buffer;
      const keyWrap = await encryptByPasskeyKey(userMasterKey);
      const keyWrapBase64 = encodeBase64(keyWrap);

      // パスキー名
      const passkeyName = new TextEncoder().encode("passkey name").buffer;
      const encryptedPasskeyNameBase64 = encodeBase64(
        await encryptByPasskeyKey(passkeyName),
      );

      // サインアップ完了処理
      await postSignupComplete({
        token,
        reg,
        encryptedPasskeyName: encryptedPasskeyNameBase64,
        keyWrap: keyWrapBase64,
      });

      // セッション情報取得
      await getAndSetSession();

      // 画面遷移
      navigate("/auth/signup/notification", {
        state: {
          kind: "completed",
        } satisfies SignupNotificationPageState,
      });
    });
  };

  return (
    <Box
      component={"form"}
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col"
    >
      <FormItem
        name="email"
        label="email"
        errorState={errors.email}
        className="m-2"
      >
        <Input
          id="email"
          type="email"
          {...register("email")}
          disabled
          className="w-full"
        />
      </FormItem>

      <FormItem
        name="userName"
        label="user name"
        errorState={errors.userName}
        className="m-2"
      >
        <Input id="userName" {...register("userName")} className="w-full" />
      </FormItem>

      <FormItem
        name="displayName"
        label="display name"
        errorState={errors.displayName}
        className="m-2"
      >
        <Input
          id="displayName"
          {...register("displayName")}
          className="w-full"
        />
      </FormItem>

      <Box className="my-5 mx-auto w-60">
        <Button type="submit" variant="contained" className="w-full">
          submit
        </Button>
      </Box>
    </Box>
  );
};
