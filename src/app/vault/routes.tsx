import type { RouteObject } from "react-router";
import { VaultListPage } from "./vault-list/vault-list-page";
import { VaultTopPage } from "./vault-top/vault-top-page";

export const vaultRouter: RouteObject[] = [
  {
    index: true,
    Component: VaultListPage,
  },
  {
    path: ":id",
    Component: VaultTopPage,
  },
];
