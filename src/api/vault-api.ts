import { api } from "./api";
import type {
  GetVaultListResponseParameter,
  PostCreateVaultRequestParameter,
  PostCreateVaultResponseParameter,
} from "./vault-dto";

export const getVaultList = () => {
  return api.get<GetVaultListResponseParameter>("/api/vault/list");
};

export const postCreateVault = (params: PostCreateVaultRequestParameter) => {
  return api.post<PostCreateVaultResponseParameter>("/api/vault", params);
};
