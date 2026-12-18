export interface PostStartPasskeyRegistrationResponseParameter {
  token: string;
  requestChallengeResponse: {
    publicKey: PublicKeyCredentialCreationOptionsJSON;
  };
}

export interface PostAuthenticatePasskeyRegistrationRequestParameter {
  token: string;
  reg: AuthenticationResponseJSON;
}

export interface PostAuthenticatePasskeyRegistrationResponseParameter {
  publicKey: PublicKeyCredentialCreationOptionsJSON;
}
export interface PostFinishPasskeyRegistrationRequestParameter {
  token: string;
  reg: RegistrationResponseJSON;
  userMasterKeyId: string;
  keyWrap: string;
  encryptedPasskeyName: string;
}
