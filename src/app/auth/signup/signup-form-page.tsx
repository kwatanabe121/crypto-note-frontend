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
import { useLoading } from "@/contexts/loading-context";
import { encodeBase64 } from "@/core/crypto/base64";
import { encrypt } from "@/core/crypto/encryption";
import { useGetSession } from "@/hooks/auth-hooks";
import { useWebAuthnOption } from "@/hooks/key-hooks";
import type { SignupNotificationPageState } from "./signup-notification-page";

const signupFormSchema = z.object({
  email: z.email("メールアドレスを取得できませんでした"),
  passkeyName: z
    .string()
    .min(1, "パスキー名を入力してください")
    .max(255, "255文字以内で入力してください"),
});

type SignupFormSchemaType = z.infer<typeof signupFormSchema>;

export const SignupFormPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addPrfExtension, deletePrfExtension, deriveAndSetPasskeyKey } =
    useWebAuthnOption();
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
    },
    resolver: zodResolver(signupFormSchema),
  });

  useEffect(() => {
    if (!token) {
      return;
    }

    withLoading(async () => {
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
      const res = await postVerifyEmail({ token, email: data.email });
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
      const passkeyKey = await deriveAndSetPasskeyKey(prf, credId);

      // 新規ユーザマスターキー作成
      const userMasterKeyRaw = crypto.getRandomValues(
        new Uint8Array(32),
      ).buffer;
      const keyWrap = await encrypt(userMasterKeyRaw, passkeyKey);
      const keyWrapBase64 = encodeBase64(keyWrap);
      const userMasterKey = await crypto.subtle.importKey(
        "raw",
        userMasterKeyRaw,
        "AES-GCM",
        false,
        ["encrypt", "decrypt"],
      );

      // パスキー名
      const passkeyName = new TextEncoder().encode(data.passkeyName).buffer;
      const encryptedPasskeyNameBase64 = encodeBase64(
        await encrypt(passkeyName, userMasterKey),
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
        name="passkeyName"
        label="パスキー名"
        errorState={errors.passkeyName}
        className="m-2"
      >
        <Input
          id="passkeyName"
          {...register("passkeyName")}
          className="w-full"
        />
      </FormItem>

      <Box className="my-5 mx-auto w-60">
        <Button type="submit" variant="contained" className="w-full">
          パスキー作成
        </Button>
      </Box>
    </Box>
  );
};
