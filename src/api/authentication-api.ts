import axios from "axios";
import type {
  GetSignupEmailRequestParameter,
  GetSignupEmailResponseParameter,
  PostFinishLoginRequestParameter,
  PostSignupCompleteReqestParamter,
  PostStartLoginRequestParameter,
  PostStartLoginResponseParameter,
  PostVerifyEmailRequestParameter,
  SignupRequestParameter,
} from "./authentication-dto";

export const api = axios.create();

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

export const postStartLogin = (param: PostStartLoginRequestParameter) => {
  return api.post<PostStartLoginResponseParameter>(
    "/api/auth/login/start",
    param,
  );
};

export const postFinishLogin = (param: PostFinishLoginRequestParameter) => {
  return api.post("/api/auth/login/finish", param);
};
