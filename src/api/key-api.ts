import { api } from "./api";
import type {
  GetUserMasterKeyRequestParamter,
  GetUserMasterKeyResponseParameter,
} from "./key-dto";

export const getUserMasterKeyWrap = async (
  params: GetUserMasterKeyRequestParamter,
) => {
  return api.get<GetUserMasterKeyResponseParameter>(
    "/api/key/user_master_key",
    { params: { ...params } },
  );
};
