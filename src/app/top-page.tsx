import { Button } from "@mui/material";
import { useSnackbar } from "notistack";
import { Link } from "react-router";
import { useAuth } from "@/contexts/auth-context";
import { useLoading } from "@/contexts/loading-context";
import { useLogin, useLogout } from "@/hooks/auth-hooks";

export const TopPage = () => {
  const { authData } = useAuth();
  const { logout } = useLogout();
  const { login } = useLogin();
  const { withLoading } = useLoading();
  const { enqueueSnackbar } = useSnackbar();

  const onClickLogout = () => {
    withLoading(async () => {
      await logout();
      enqueueSnackbar({ message: "ログアウトしました", variant: "success" });
    });
  };

  const onClickLogin = () => {
    withLoading(async () => {
      try {
        await login();
        enqueueSnackbar({ message: "ログインしました", variant: "success" });
      } catch {
        enqueueSnackbar({
          message: "ログインに失敗しました",
          variant: "error",
        });
      }
    });
  };

  return (
    <ul>
      <li>
        <Link to="/auth/signup">サインアップ</Link>
      </li>
      <li>
        <Button onClick={onClickLogout} variant="outlined" disabled={!authData}>
          ログアウト
        </Button>
      </li>
      <li>
        <Button
          onClick={onClickLogin}
          variant="contained"
          disabled={!!authData}
        >
          ログイン
        </Button>
      </li>
      <li>
        <Link to="/vault">保管庫トップ</Link>
      </li>
    </ul>
  );
};
