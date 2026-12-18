import type { RouteObject } from "react-router";
import { AuthRequiredProvider } from "@/contexts/auth-context";
import { AuthLayout } from "./auth/auth-layout";
import { authRouter } from "./auth/routes";
import { TopPage } from "./top-page";
import { userSettingRouter } from "./user-setting/routes";
import { UserSettingLayout } from "./user-setting/user-setting-layout";
import { vaultRouter } from "./vault/routes";
import { VaultLayout } from "./vault/vault-layout";

export const appRouter: RouteObject[] = [
  {
    index: true,
    Component: TopPage,
  },
  {
    path: "auth",
    element: <AuthLayout />,
    children: authRouter,
  },
  {
    path: "user-setting",
    element: (
      <AuthRequiredProvider>
        <UserSettingLayout />
      </AuthRequiredProvider>
    ),
    children: userSettingRouter,
  },
  {
    path: "vault",
    element: (
      <AuthRequiredProvider>
        <VaultLayout />
      </AuthRequiredProvider>
    ),
    children: vaultRouter,
  },
  {
    path: "*",
    element: <div>page not found</div>,
  },
];
