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
    if (token) {
      setValue("token", token);
      getSignupEmail({ token })
        .then((res) => {
          setValue("email", res.data.email);
        })
        .catch((_) => {
          navigate("/auth/signup/notification", {
            state: {
              kind: "failedToGetEmail",
            } satisfies SignupNotificationPageState,
          });
        });
    }
  }, [token, setValue, navigate]);

  const onSubmit = (data: SignupFormSchemaType) => {
    if (!token) return;

    postVerifyEmail(data).then(({ data: option }) => {
      if (!option.publicKey) return;

      // prf設定
      option.publicKey.extensions = {
        ...option.publicKey.extensions,
        prf: {
          eval: {
            first: new TextEncoder().encode("minobox:key-derivation-key:v1"),
          },
        },
      };

      // challengeを文字列からバイナリに変換
      if (typeof option.publicKey.challenge === "string") {
        option.publicKey.challenge = Uint8Array.fromBase64(
          option.publicKey.challenge,
          { alphabet: "base64url" },
        );
      }

      // user id変換
      if (typeof option.publicKey.user.id === "string") {
        option.publicKey.user.id = new TextEncoder().encode(
          option.publicKey.user.id,
        ).buffer;
      }

      // パスキー作成
      console.log(option);
      navigator.credentials.create(option).then((cred) => {
        if (!(cred instanceof PublicKeyCredential)) return;

        const reg = cred.toJSON();
        if (!reg.clientExtensionResults.prf?.results?.first) return;
        const prfResult = reg.clientExtensionResults.prf.results.first;
        delete reg.clientExtensionResults.prf.results; // prf結果はバックエンドに送らない

        // パスキーのprfから導出した鍵を登録
        const masterKeyRaw = new TextEncoder().encode(prfResult).buffer;
        crypto.subtle
          .importKey("raw", masterKeyRaw, "HKDF", false, ["deriveKey"])
          .then((masterKey) => {
            // kek(key encryption key)導出
            const salt = new TextEncoder().encode("salt").buffer;
            const info = new TextEncoder().encode(
              "minobox:key-encryption-key:v1",
            );
            crypto.subtle
              .deriveKey(
                { name: "HKDF", hash: "SHA-256", salt, info },
                masterKey,
                { name: "AES-GCM", length: 256 },
                false,
                ["encrypt", "decrypt"],
              )
              .then((kek) => {
                // パスキー名の暗号化
                const iv = crypto.getRandomValues(new Uint8Array(12));
                const passkeyName = new TextEncoder().encode("passkey_name");
                crypto.subtle
                  .encrypt({ name: "AES-GCM", iv }, kek, passkeyName)
                  .then((encryptedPasskeyNameRaw) => {
                    // ユーザマスタキーの作成と暗号化
                    const iv = crypto.getRandomValues(new Uint8Array(12));
                    const userMasterKey = crypto.getRandomValues(
                      new Uint8Array(32),
                    );
                    crypto.subtle
                      .encrypt({ name: "AES-GCM", iv }, kek, userMasterKey)
                      .then((keyWrapRaw) => {
                        // サインアップ完了処理
                        const encryptedPasskeyNameBase64 = new Uint8Array(
                          encryptedPasskeyNameRaw,
                        ).toBase64({
                          alphabet: "base64url",
                          omitPadding: true,
                        });
                        const keyWrapBase64 = new Uint8Array(
                          keyWrapRaw,
                        ).toBase64({
                          alphabet: "base64url",
                          omitPadding: true,
                        });

                        postSignupComplete({
                          token,
                          reg: JSON.stringify(reg),
                          encryptedPasskeyName: encryptedPasskeyNameBase64,
                          keyWrap: keyWrapBase64,
                        }).then((_) => {
                          navigate("/auth/signup/notification", {
                            state: {
                              kind: "completed",
                            } satisfies SignupNotificationPageState,
                          });
                        });
                      });
                  });
              });
          });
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
        <Input {...register("userName")} className="w-full" />
      </FormItem>

      <FormItem
        name="displayName"
        label="display name"
        errorState={errors.displayName}
        className="m-2"
      >
        <Input {...register("displayName")} className="w-full" />
      </FormItem>

      <Box className="my-5 mx-auto w-60">
        <Button type="submit" variant="contained" className="w-full">
          submit
        </Button>
      </Box>
    </Box>
  );
};
