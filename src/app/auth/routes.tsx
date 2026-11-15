import { Navigate, type RouteObject } from "react-router";
import { SignupFormPage } from "./signup/signup-form-page";
import { SingupNotificationPage } from "./signup/signup-notification-page";
// import { SignupPage } from "./signup/signup-page";

export const authRouter: RouteObject[] = [
  {
    path: "signup",
    children: [
      {
        index: true,
        element: <Navigate to="/" />,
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
