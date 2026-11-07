import { api } from "./api";
import type {
  GetVaultListResponseParameter,
  GetVaultRequestParameter,
  GetVaultResponse,
  PostCreateVaultRequestParameter,
  PostCreateVaultResponseParameter,
} from "./vault-dto";

export const getVaultList = () => {
  return api.get<GetVaultListResponseParameter>("/api/vault");
};

export const getVault = (params: GetVaultRequestParameter) => {
  return api.get<GetVaultResponse>(`/api/vault/${params.vaultId}`);
};

export const postCreateVault = (params: PostCreateVaultRequestParameter) => {
  return api.post<PostCreateVaultResponseParameter>("/api/vault", params);
};
