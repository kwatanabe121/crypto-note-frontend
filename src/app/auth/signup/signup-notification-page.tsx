import { Box } from "@mui/material";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

type SignupNotificationKind = "emailSent" | "completed" | "failedToGetEmail";

export type SignupNotificationPageState = {
  kind: SignupNotificationKind;
};

export const SingupNotificationPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { kind } = location.state as SignupNotificationPageState;

  const [count, setCount] = useState(10);

  useEffect(() => {
    if (kind === "completed") {
      if (count === 0) {
        navigate("/vault");
      } else {
        setTimeout(() => {
          setCount(count - 1);
        }, 1000);
      }
    }
  }, [count, kind, navigate]);

  let message = "不正なページ遷移が発生しました";
  if (kind === "emailSent") {
    message =
      "サインアップURLを記載したメールを指定したアドレスに送信しました。";
  } else if (kind === "completed") {
    message = `サインアップが完了しました。${count}秒後にリダイレクトします。`;
  } else if (kind === "failedToGetEmail") {
    message =
      "メールアドレスの取得に失敗しました。始めからやり直してください。";
  }

  return <Box className="text-center">{message}</Box>;
};
