import type { RouteObject } from "react-router";
import { LoginPage } from "./login-page";
import { SignupFormPage } from "./signup-form-page";
import { SignupPage } from "./signup-page";
import { AuthTestPage } from "./test-page";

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
    children: [
      {
        index: true,
        Component: SignupPage,
      },
      {
        path: "form",
        Component: SignupFormPage,
      },
    ],
  },
];

if (import.meta.env.MODE === "development") {
  authRouter.push({ path: "test", Component: AuthTestPage });
}
