import { Outlet } from "react-router";
import { PageHeader } from "../components/page-header";

export const UserSettingLayout = () => {
  return (
    <PageHeader>
      <Outlet />
    </PageHeader>
  );
};
