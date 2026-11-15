import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Input } from "@mui/material";
import { useSnackbar } from "notistack";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import z from "zod";
import { postSignupRequest } from "@/api/authentication-api";
import { FormItem } from "@/components/form-item";
import { useLoading } from "@/contexts/loading-context";
import type { SignupNotificationPageState } from "./signup-notification-page";

const signupFormSchema = z.object({
  email: z.email("メールアドレスを入力してください").min(1, "入力してください"),
});

type SignupFormSchemaType = z.infer<typeof signupFormSchema>;

export const SignupPage = () => {
  const navigate = useNavigate();
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<SignupFormSchemaType>({
    defaultValues: { email: "" },
    resolver: zodResolver(signupFormSchema),
  });

  const onSubmit = (data: SignupFormSchemaType) => {
    withLoading(async () => {
      try {
        await postSignupRequest({ email: data.email });
        navigate("/auth/signup/notification", {
          state: { kind: "emailSent" } satisfies SignupNotificationPageState,
        });
      } catch {
        enqueueSnackbar({
          message: "サインアップ要求に失敗しました",
          variant: "error",
        });
      }
    });
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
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
          className="w-full"
        />
      </FormItem>

      <Box className="w-60 mt-4 mx-auto">
        <Button type="submit" variant="contained" className="w-60 mx-auto">
          submit
        </Button>
      </Box>
    </Box>
  );
};
