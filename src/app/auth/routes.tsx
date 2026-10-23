import type { RouteObject } from "react-router";
import { LoginPage } from "./login-page";
import { SignupFormPage } from "./signup/signup-form-page";
import { SignupLayout } from "./signup/signup-layout";
import { SingupNotificationPage } from "./signup/signup-notification-page";
import { SignupPage } from "./signup/signup-page";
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
    element: <SignupLayout />,
    children: [
      {
        index: true,
        Component: SignupPage,
      },
      {
        path: "form",
        Component: SignupFormPage,
      },
      {
        path: "notification",
        Component: SingupNotificationPage,
      },
    ],
  },
];

if (import.meta.env.MODE === "development") {
  authRouter.push({ path: "test", Component: AuthTestPage });
}
