export interface PostStartPasskeyRegistrationResponseParameter {
  token: string;
  creationChallengeResponse: {
    publicKey: PublicKeyCredentialCreationOptionsJSON;
  };
}

export interface PostFinishPasskeyRegistrationRequestParameter {
  token: string;
  reg: RegistrationResponseJSON;
  userMasterKeyId: string;
  keyWrap: string;
  encryptedPasskeyName: string;
}
