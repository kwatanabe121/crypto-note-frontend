import type { RouteObject } from "react-router";
import { NodePage } from "./vault-content/node-page";
import { VaultContentLayout } from "./vault-content/vault-content-layout";
import { VaultTopPage } from "./vault-content/vault-top-page";
import { VaultListPage } from "./vault-list/vault-list-page";

export const vaultRouter: RouteObject[] = [
  {
    index: true,
    Component: VaultListPage,
  },
  {
    path: ":vaultId",
    element: <VaultContentLayout />,
    children: [
      {
        index: true,
        Component: VaultTopPage,
      },
      {
        path: "node/:nodeId",
        Component: NodePage,
      },
    ],
  },
];
