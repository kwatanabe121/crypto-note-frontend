import type { RouteObject } from "react-router";
import { appRouter } from "./app/routes";

export const rootRouter: RouteObject[] = [
  {
    index: true,
    element: <div>top page</div>,
  },
  {
    path: "/helloworld",
    element: <div>hello world!</div>,
  },
  {
    children: appRouter,
  },
];
