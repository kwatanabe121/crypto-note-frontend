import type { RouteObject } from "react-router";
import { LoginPage } from "./login-page";
import { SingupPage } from "./signup-page";

export const authRouter: RouteObject[] = [
  {
    index: true,
    element: <div>auth top page</div>,
  },
  {
    path: "login",
    Component: LoginPage,
  },
  {
    path: "signup",
    Component: SingupPage,
  },
];
