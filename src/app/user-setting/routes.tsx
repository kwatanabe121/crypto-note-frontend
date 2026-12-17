import type { RouteObject } from "react-router";
import { PasskeySetting } from "./passkey-registration";
import { UserSetting } from "./user-setting";

export const userSettingRouter: RouteObject[] = [
  {
    index: true,
    Component: UserSetting,
  },
  {
    path: "passkey",
    Component: PasskeySetting,
  },
];
