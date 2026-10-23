import { Box } from "@mui/material";
import { useLocation } from "react-router";

type SignupNotificationKind = "emailSent" | "completed" | "failedToGetEmail";

export type SignupNotificationPageState = {
  kind: SignupNotificationKind;
};

export const SingupNotificationPage = () => {
  const location = useLocation();
  const { kind } = location.state as SignupNotificationPageState;

  let message = "不正なページ遷移が発生しました";
  if (kind === "emailSent") {
    message =
      "サインアップURLを記載したメールを指定したアドレスに送信しました。";
  } else if (kind === "completed") {
    message = "サインアップが完了しました。";
  } else if (kind === "failedToGetEmail") {
    message =
      "メールアドレスの取得に失敗しました。始めからやり直してください。";
  }

  return <Box className="text-center">{message}</Box>;
};
