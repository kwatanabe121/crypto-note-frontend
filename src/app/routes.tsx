import { Navigate, type RouteObject } from "react-router";
import { AuthRequiredProvider } from "@/contexts/auth-context";
import { AuthLayout } from "./auth/auth-layout";
import { authRouter } from "./auth/routes";
import { AuthenticationFailed } from "./components/authentication-failed";
import { LogOut } from "./components/logout";
import { userSettingRouter } from "./user-setting/routes";
import { UserSettingLayout } from "./user-setting/user-setting-layout";
import { vaultRouter } from "./vault/routes";
import { VaultLayout } from "./vault/vault-layout";

export const appRouter: RouteObject[] = [
  {
    index: true,
    element: <Navigate to="/vault" />,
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
    path: "logout",
    Component: LogOut,
  },
  {
    path: "authentication-failed",
    Component: AuthenticationFailed,
  },
  {
    path: "*",
    element: <div>page not found</div>,
  },
];
