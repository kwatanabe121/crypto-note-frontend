import { Button } from "@mui/material";
import { Link } from "react-router";
import { useLogout } from "@/hooks/auth-hooks";

export const TopPage = () => {
  const { logout } = useLogout();

  const onLogout = () => {
    logout();
  };

  return (
    <ul>
      <li>
        <Link to="/auth/signup">サインアップ</Link>
      </li>
      <li>
        <Button onClick={onLogout} variant="outlined">
          ログアウト
        </Button>
      </li>
      <li>
        <Link to="/vault">保管庫トップ</Link>
      </li>
    </ul>
  );
};
