import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Input } from "@mui/material";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import z from "zod";
import { FormItem } from "@/components/form-item";
import { useAuth } from "@/contexts/auth-context";
import { useLogin } from "@/hooks/auth-hooks";

const loginFormSchema = z.object({
  email: z.email("メールアドレス形式で入力してください"),
});

type LoginFormType = z.infer<typeof loginFormSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const { setLoginEmail } = useAuth();
  const { login } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormType>({
    defaultValues: {
      email: "",
    },
    resolver: zodResolver(loginFormSchema),
  });

  const onSubmit = (data: LoginFormType) => {
    // ログインメールアドレスを設定
    setLoginEmail(data.email);

    // ログイン処理実行
    login(data.email).then((_) => {
      // 保管庫トップに遷移
      navigate("/vault");
    });
  };

  return (
    <Box component={"form"} onSubmit={handleSubmit(onSubmit)}>
      <FormItem
        name="email"
        label="email"
        errorState={errors.email}
        className="m-2"
      >
        <Input type="email" className="w-full" {...register("email")} />
      </FormItem>

      <Box className="my-5 mx-auto w-60">
        <Button type="submit" variant="contained" className="w-full">
          login
        </Button>
      </Box>
    </Box>
  );
};
