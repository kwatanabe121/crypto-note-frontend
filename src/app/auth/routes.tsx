import type { RouteObject } from "react-router";
import { SignupFormPage } from "./signup/signup-form-page";
import { SingupNotificationPage } from "./signup/signup-notification-page";
import { SignupPage } from "./signup/signup-page";

export const authRouter: RouteObject[] = [
  {
    index: true,
    element: <div>auth top page</div>,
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
      {
        path: "notification",
        Component: SingupNotificationPage,
      },
    ],
  },
];
