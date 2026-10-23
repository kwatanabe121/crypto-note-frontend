export interface SignupRequestParameter {
  email: string;
}

export interface GetSignupEmailRequestParameter {
  token: string;
}

export interface GetSignupEmailResponseParameter {
  email: string;
}

export interface PostVerifyEmailRequestParameter {
  token: string;
  email: string;
  userName: string;
  displayName: string;
}

export interface PostSignupCompleteReqestParamter {
  token: string;
  reg: string;
  encryptedPasskeyName: string;
  keyWrap: string;
}
