import { Outlet, type RouteObject } from "react-router";
import { appRouter } from "./app/routes";
import { AuthContextProvider } from "./contexts/auth-context";

export const rootRouter: RouteObject[] = [
  {
    element: (
      <AuthContextProvider>
        <Outlet />
      </AuthContextProvider>
    ),
    children: appRouter,
  },
];
