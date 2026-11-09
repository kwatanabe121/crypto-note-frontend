import { getUserMasterKeyWrap, getVaultKeyWrap } from "@/api/key-api";
import { getSession } from "@/api/session-api";
import {
  getNode,
  getNodeChildren,
  getVault,
  getVaultChildren,
  getVaultList,
  postCreateNode,
  postCreateVault,
} from "@/api/vault-api";
import { useApiCallOrLogin } from "./auth-hooks";

export const useKeyApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return {
    getUserMasterKeyWrap: apiCallOrLogin(getUserMasterKeyWrap),
    getVaultKeyWrap: apiCallOrLogin(getVaultKeyWrap),
  };
};

export const useSessionApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return { getSession: apiCallOrLogin(getSession) };
};

export const useVaultApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return {
    getVaultList: apiCallOrLogin(getVaultList),
    getVault: apiCallOrLogin(getVault),
    postCreateVault: apiCallOrLogin(postCreateVault),
    getVaultChildren: apiCallOrLogin(getVaultChildren),
    getNodeChildren: apiCallOrLogin(getNodeChildren),
    postCreateNode: apiCallOrLogin(postCreateNode),
    getNode: apiCallOrLogin(getNode),
  };
};
