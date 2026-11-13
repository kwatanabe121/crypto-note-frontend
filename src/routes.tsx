import { SnackbarProvider } from "notistack";
import { Outlet, type RouteObject } from "react-router";
import { appRouter } from "./app/routes";
import { AuthContextProvider } from "./contexts/auth-context";
import { KeyContextProvider } from "./contexts/key-context";
import { LoadingContextProvider } from "./contexts/loading-context";
import { VaultContextProvider } from "./contexts/vault-context";

export const rootRouter: RouteObject[] = [
  {
    element: (
      <SnackbarProvider
        autoHideDuration={3000}
        anchorOrigin={{ horizontal: "center", vertical: "top" }}
        dense
        className="justify-center"
      >
        <LoadingContextProvider>
          <AuthContextProvider>
            <KeyContextProvider>
              <VaultContextProvider>
                <title>minobox</title>
                <Outlet />
              </VaultContextProvider>
            </KeyContextProvider>
          </AuthContextProvider>
        </LoadingContextProvider>
      </SnackbarProvider>
    ),
    children: appRouter,
  },
];
