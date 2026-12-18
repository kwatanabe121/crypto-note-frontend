import { Link } from "react-router";

export const UserSetting = () => {
  return (
    <ul>
      <li>
        <Link to="/user-setting/passkey">パスキー管理</Link>
      </li>
    </ul>
  );
};
