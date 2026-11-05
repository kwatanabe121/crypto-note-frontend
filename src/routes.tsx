import { Outlet, type RouteObject } from "react-router";
import { appRouter } from "./app/routes";
import { AuthContextProvider } from "./contexts/auth-context";
import { KeyContextProvider } from "./contexts/key-context";

export const rootRouter: RouteObject[] = [
  {
    element: (
      <AuthContextProvider>
        <KeyContextProvider>
          <Outlet />
        </KeyContextProvider>
      </AuthContextProvider>
    ),
    children: appRouter,
  },
];
