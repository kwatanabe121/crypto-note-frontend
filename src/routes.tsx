import { Outlet, type RouteObject } from "react-router";
import { appRouter } from "./app/routes";
import { AuthContextProvider } from "./contexts/auth-context";
import { KeyContextProvider } from "./contexts/key-context";
import { LoadingContextProvider } from "./contexts/loading-context";
import { VaultContextProvider } from "./contexts/vault-context";

export const rootRouter: RouteObject[] = [
  {
    element: (
      <LoadingContextProvider>
        <AuthContextProvider>
          <KeyContextProvider>
            <VaultContextProvider>
              <Outlet />
            </VaultContextProvider>
          </KeyContextProvider>
        </AuthContextProvider>
      </LoadingContextProvider>
    ),
    children: appRouter,
  },
];
