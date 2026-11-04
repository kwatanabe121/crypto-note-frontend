import { Link } from "react-router";

export const TopPage = () => {
  return (
    <ul>
      <li>
        <Link to="/auth/login">ログイン</Link>
      </li>
      <li>
        <Link to="/auth/signup">サインアップ</Link>
      </li>
      <li>
        <Link to="/vault">保管庫トップ</Link>
      </li>
    </ul>
  );
};
