import type { RouteObject } from "react-router";
import { VaultListPage } from "./vault-list/vault-list-page";

export const vaultRouter: RouteObject[] = [
  {
    index: true,
    Component: VaultListPage,
  },
];
