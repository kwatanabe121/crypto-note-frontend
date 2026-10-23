import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Input } from "@mui/material";
import { type ChangeEvent, type SubmitEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import z from "zod";
import { postSignupRequest } from "@/api/authentication-api";
import { FormItem } from "@/components/form-item";

const signupFormSchema = z.object({
  email: z.email("メールアドレスを入力してください").min(1, "入力してください"),
});

type SignupFormSchemaType = z.infer<typeof signupFormSchema>;

export const SignupPage = () => {
  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<SignupFormSchemaType>({
    defaultValues: { email: "" },
    resolver: zodResolver(signupFormSchema),
  });

  const onSubmit = (data: SignupFormSchemaType) => {
    postSignupRequest({ email: data.email }).then((_) => {
      navigate("/auth/signup/request-received");
    });
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      className="w-lg mx-auto mt-10 flex flex-col"
    >
      <FormItem
        name="email"
        label="email"
        errorState={errors.email}
        className="m-2"
      >
        <Input type="email" {...register("email")} className="w-full" />
      </FormItem>

      <Box className="w-60 mt-4 mx-auto">
        <Button type="submit" variant="contained" className="w-60 mx-auto">
          submit
        </Button>
      </Box>
    </Box>
  );
};
