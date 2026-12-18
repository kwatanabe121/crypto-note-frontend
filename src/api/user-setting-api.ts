import { api } from "./api";
import type {
  PostAuthenticatePasskeyRegistrationRequestParameter,
  PostAuthenticatePasskeyRegistrationResponseParameter,
  PostFinishPasskeyRegistrationRequestParameter,
  PostStartPasskeyRegistrationResponseParameter,
} from "./user-setting-dto";

export const postStartPasskeyRegistration = () => {
  return api.post<PostStartPasskeyRegistrationResponseParameter>(
    "/api/user_setting/passkey/start_registration",
  );
};

export const postAuthenticatePasskeyRegistration = (
  params: PostAuthenticatePasskeyRegistrationRequestParameter,
) => {
  return api.post<PostAuthenticatePasskeyRegistrationResponseParameter>(
    "/api/user_setting/passkey/authenticate_registration",
    params,
  );
};

export const postFinishPasskeyRegistration = (
  params: PostFinishPasskeyRegistrationRequestParameter,
) => {
  return api.post("/api/user_setting/passkey/finish_registration", params);
};
