import type { RouteObject } from "react-router";
import { authRouter } from "./auth/routes";

export const appRouter: RouteObject[] = [
  {
    path: "auth",
    children: authRouter,
  },
  {
    path: "*",
    element: <div>page not found</div>,
  },
];
