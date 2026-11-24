import type { NodeKind } from "@/core/data/node";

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
  signKeySeedWrapBase64: string;
  signPublicKeyBase64: string;
  challengeId: string;
  signBase64: string;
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

export interface GetVaultChildrenRequestParameter {
  vaultId: string;
}

export interface LatestNodeRevision {
  nodeId: string;
  vaultId: string;
  vaultKeyId: string;
  parentId: string | null;
  kind: NodeKind;
  createdAt: string;
  updatedAt: string | null;
  serialNumber: number;
  metadataPayload: string | null;
}

export type GetVaultChildrenResponseParameter = LatestNodeRevision[];

export interface GetNodeChildrenRequestParameter {
  nodeId: string;
}

export type GetNodeChildrenResponseParameter = LatestNodeRevision[];

export interface PostCreateNodeRequestJsonParameter {
  vaultId: string;
  kind: NodeKind;
  parentId: string | null;
  vaultKeyId: string;
  metadataBase64: string;
  challengeId: string;
  signBase64: string;
}

export interface PostCreateNodeRequestParameter {
  json: PostCreateNodeRequestJsonParameter;
  content?: ArrayBuffer;
}

export interface PostCreateNodeResponseParameter {
  id: string;
  vaultId: string;
  parentId: string | null;
  kind: NodeKind;
  createdAt: string;
  updatedAt: string;
}

export interface GetNodeRequestParameter {
  nodeId: string;
}

export type GetNodeResponseParameter = LatestNodeRevision;

export interface GetNodeContentPayloadRequestParameter {
  nodeId: string;
  serialNumber: number;
  vaultKeyId: string;
}

export interface PostAddNewRevisionRequestJsonParameter {
  nodeId: string;
  vaultKeyId: string;
  metadataBase64?: string;
  challengeId: string;
  signBase64: string;
}

export interface PostAddNewRevisionRequestParameter {
  json: PostAddNewRevisionRequestJsonParameter;
  content?: ArrayBuffer;
}

export type PostAddNewRevisionResponseParameter = LatestNodeRevision;

export interface DeleteNodeRequestParameter {
  nodeId: string;
  challengeId: string;
  signBase64: string;
}

export interface DeleteVaultRequestParameter {
  vaultId: string;
  challengeId: string;
  signBase64: string;
}

export interface PostRequestChallengeResponseParameter {
  challengeId: string;
  challengeBase64: string;
}
