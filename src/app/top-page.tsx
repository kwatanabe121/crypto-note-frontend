import { Button } from "@mui/material";
import { Link } from "react-router";
import { useAuth } from "@/contexts/auth-context";
import { useLoading } from "@/contexts/loading-context";
import { useLogout } from "@/hooks/auth-hooks";

export const TopPage = () => {
  const { authData } = useAuth();
  const { logout } = useLogout();
  const { withLoading } = useLoading();

  const onLogout = () => {
    withLoading(async () => {
      await logout();
    });
  };

  return (
    <ul>
      <li>
        <Link to="/auth/signup">サインアップ</Link>
      </li>
      <li>
        <Button onClick={onLogout} variant="outlined" disabled={!authData}>
          ログアウト
        </Button>
      </li>
      <li>
        <Link to="/vault">保管庫トップ</Link>
      </li>
    </ul>
  );
};
