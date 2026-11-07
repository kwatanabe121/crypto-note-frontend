export interface GetVaultRequestParameter {
  vaultId: string;
}

export interface GetVaultResponse {
  id: string;
  ownerUserId: string;
  currentVaultKeyId: string;
  createdAt: string;
  updatedAt: string;
}

export type GetVaultListResponseParameter = GetVaultResponse[];

export interface PostCreateVaultRequestParameter {
  vaultNameBase64: string;
  vaultKeyWrapBase64: string;
  wrapperUserMasterKeyId: string;
}

export interface PostCreateVaultResponseParameter {
  id: string;
  ownerUserId: string;
  currentVaultKeyId: string;
  createdAt: string;
  updatedAt: string;
}
