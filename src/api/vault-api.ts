import { serializeChunks } from "@/core/data/chunk";
import { api } from "./api";
import type {
  DeleteNodeRequestParameter,
  DeleteVaultRequestParameter,
  GetNodeChildrenRequestParameter,
  GetNodeChildrenResponseParameter,
  GetNodeContentPayloadRequestParameter,
  GetNodeRequestParameter,
  GetNodeResponseParameter,
  GetVaultChildrenRequestParameter,
  GetVaultChildrenResponseParameter,
  GetVaultListResponseParameter,
  GetVaultRequestParameter,
  GetVaultResponse,
  PostAddNewRevisionRequestParameter,
  PostAddNewRevisionResponseParameter,
  PostCreateNodeRequestParameter,
  PostCreateNodeResponseParameter,
  PostCreateVaultRequestParameter,
  PostCreateVaultResponseParameter,
  PostRequestChallengeResponseParameter,
} from "./vault-dto";

export const getVaultList = () => {
  return api.get<GetVaultListResponseParameter>("/api/vault");
};

export const getVault = (params: GetVaultRequestParameter) => {
  return api.get<GetVaultResponse>(`/api/vault/${params.vaultId}`);
};

export const postCreateVault = (params: PostCreateVaultRequestParameter) => {
  return api.post<PostCreateVaultResponseParameter>("/api/vault", params);
};

export const getVaultChildren = (params: GetVaultChildrenRequestParameter) => {
  return api.get<GetVaultChildrenResponseParameter>(
    `/api/vault/${params.vaultId}/children`,
  );
};

export const getNodeChildren = (params: GetNodeChildrenRequestParameter) => {
  return api.get<GetNodeChildrenResponseParameter>(
    `/api/vault/node/${params.nodeId}/children`,
  );
};

export const postCreateNode = (params: PostCreateNodeRequestParameter) => {
  const json = new TextEncoder().encode(JSON.stringify(params.json)).buffer;
  const data = serializeChunks(
    params.content ? [json, params.content] : [json],
  );

  return api.post<PostCreateNodeResponseParameter>("/api/vault/node", data, {
    headers: { "Content-Type": "application/octet-stream" },
  });
};

export const getNode = (params: GetNodeRequestParameter) => {
  return api.get<GetNodeResponseParameter>(`/api/vault/node/${params.nodeId}`);
};

export const getNodeContentPayload = (
  params: GetNodeContentPayloadRequestParameter,
) => {
  return api.get<ArrayBuffer>(
    `/api/vault/node/${params.nodeId}/${params.serialNumber}/payload/${params.vaultKeyId}`,
    {
      responseType: "arraybuffer",
    },
  );
};

export const postAddNewRevision = (
  params: PostAddNewRevisionRequestParameter,
) => {
  const json = new TextEncoder().encode(JSON.stringify(params.json)).buffer;
  const data = serializeChunks(
    params.content ? [json, params.content] : [json],
  );

  return api.post<PostAddNewRevisionResponseParameter>(
    "/api/vault/node/revisions",
    data,
    {
      headers: { "Content-Type": "application/octet-stream" },
    },
  );
};

export const deleteNode = (params: DeleteNodeRequestParameter) => {
  return api.delete("/api/vault/node", { data: params });
};

export const deleteVault = (params: DeleteVaultRequestParameter) => {
  return api.delete("/api/vault", { data: params });
};

export const postRequestChallenge = () => {
  return api.post<PostRequestChallengeResponseParameter>(
    "/api/vault/request_challenge",
  );
};
