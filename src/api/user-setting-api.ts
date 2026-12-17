import { api } from "./api";
import type {
  PostFinishPasskeyRegistrationRequestParameter,
  PostStartPasskeyRegistrationResponseParameter,
} from "./user-setting-dto";

export const postStartPasskeyRegistration = () => {
  return api.post<PostStartPasskeyRegistrationResponseParameter>(
    "/api/user_setting/passkey_registration/start",
  );
};

export const postFinishPasskeyRegistration = (
  params: PostFinishPasskeyRegistrationRequestParameter,
) => {
  return api.post("/api/user_setting/passkey_registration/finish", params);
};
