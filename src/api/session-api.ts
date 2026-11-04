import { api } from "./api";
import type { GetSessionResponse } from "./session-dto";

export const getSession = () => {
  return api.get<GetSessionResponse>("/api/session");
};
