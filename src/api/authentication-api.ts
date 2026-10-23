import { api } from "./api";
import type {
  GetSignupEmailRequestParameter,
  GetSignupEmailResponseParameter,
  PostSignupCompleteReqestParamter,
  PostVerifyEmailRequestParameter,
  SignupRequestParameter,
} from "./authentication-dto";

export const postSignupRequest = (param: SignupRequestParameter) => {
  return api.post("/api/auth/signup/request", param);
};

export const getSignupEmail = (param: GetSignupEmailRequestParameter) => {
  return api.get<GetSignupEmailResponseParameter>(
    "/api/auth/signup/get_email",
    { params: { ...param } },
  );
};

export const postVerifyEmail = (param: PostVerifyEmailRequestParameter) => {
  return api.post<CredentialCreationOptions>(
    "/api/auth/signup/verify_email",
    param,
  );
};

export const postSignupComplete = (param: PostSignupCompleteReqestParamter) => {
  return api.post("/api/auth/signup/complete", param);
};
