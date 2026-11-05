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

export interface PostVerifyEmailResponseParameter {
  publicKey: PublicKeyCredentialCreationOptionsJSON;
}

export interface PostSignupCompleteReqestParamter {
  token: string;
  reg: RegistrationResponseJSON | AuthenticationResponseJSON;
  encryptedPasskeyName: string;
  keyWrap: string;
}

export interface PostStartLoginResponseParameter {
  token: string;
  requestChallengeResponse: {
    publicKey: PublicKeyCredentialRequestOptionsJSON;
    mediation?: CredentialMediationRequirement;
  };
}

export interface PostFinishLoginRequestParameter {
  token: string;
  reg: RegistrationResponseJSON | AuthenticationResponseJSON;
}
