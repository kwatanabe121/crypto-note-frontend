export interface GetUserMasterKeyRequestParamter {
  passkeyCredId: string;
}

export interface GetUserMasterKeyResponseParameter {
  userMasterKeyId: string;
  keyWrap: string;
}

export interface GetVaultKeyRequestParameter {
  vaultKeyId: string;
}

export interface GetVaultKeyResponseParameter {
  vaultKeyId: string;
  wrapperUserMasterKeyId: string;
  keyWrap: string;
  vaultName: string;
  signKeySeedWrap: string;
}
