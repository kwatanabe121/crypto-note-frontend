import { api } from "./api";
import type { GetSessionResponse } from "./session-dto";

export const getSession = () => {
  return api.get<GetSessionResponse>("/api/session");
};

export const deleteSession = () => {
  return api.delete("/api/session/revoke");
};
