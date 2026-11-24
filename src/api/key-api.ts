import { api } from "./api";
import type {
  GetUserMasterKeyRequestParamter,
  GetUserMasterKeyResponseParameter,
  GetVaultKeyRequestParameter,
  GetVaultKeyResponseParameter,
} from "./key-dto";

export const getUserMasterKeyWrap = (
  params: GetUserMasterKeyRequestParamter,
) => {
  return api.get<GetUserMasterKeyResponseParameter>(
    "/api/key/user_master_key",
    { params: { ...params } },
  );
};

export const getVaultKeyWrap = (params: GetVaultKeyRequestParameter) => {
  return api.get<GetVaultKeyResponseParameter>("/api/key/vault_key", {
    params: { ...params },
  });
};
