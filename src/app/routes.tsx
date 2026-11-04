import type { RouteObject } from "react-router";
import { AuthRequiredProvider } from "@/contexts/auth-context";
import { AuthLayout } from "./auth/auth-layout";
import { authRouter } from "./auth/routes";
import { TopPage } from "./top-page";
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
