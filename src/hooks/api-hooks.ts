import { useMemo } from "react";
import { getUserMasterKeyWrap, getVaultKeyWrap } from "@/api/key-api";
import { getSession } from "@/api/session-api";
import {
  postAuthenticatePasskeyRegistration,
  postFinishPasskeyRegistration,
  postStartPasskeyRegistration,
} from "@/api/user-setting-api";
import {
  deleteNode,
  deleteVault,
  getNode,
  getNodeChildren,
  getNodeContentPayload,
  getVault,
  getVaultChildren,
  getVaultList,
  postAddNewRevision,
  postCreateNode,
  postCreateVault,
  postRequestChallenge,
} from "@/api/vault-api";
import { useApiCallOrLogin } from "./auth-hooks";

export const useKeyApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return {
    getUserMasterKeyWrap: useMemo(() => {
      return apiCallOrLogin(getUserMasterKeyWrap);
    }, [apiCallOrLogin]),

    getVaultKeyWrap: useMemo(() => {
      return apiCallOrLogin(getVaultKeyWrap);
    }, [apiCallOrLogin]),
  };
};

export const useSessionApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return {
    getSession: useMemo(() => {
      return apiCallOrLogin(getSession);
    }, [apiCallOrLogin]),
  };
};

export const useUserSettingApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return {
    postStartPasskeyRegistration: useMemo(() => {
      return apiCallOrLogin(postStartPasskeyRegistration);
    }, [apiCallOrLogin]),

    postAuthenticatePasskeyRegistration: useMemo(() => {
      return apiCallOrLogin(postAuthenticatePasskeyRegistration);
    }, [apiCallOrLogin]),

    postFinishPasskeyRegistration: useMemo(() => {
      return apiCallOrLogin(postFinishPasskeyRegistration);
    }, [apiCallOrLogin]),
  };
};

export const useVaultApi = () => {
  const { apiCallOrLogin } = useApiCallOrLogin();

  return {
    getVaultList: useMemo(() => {
      return apiCallOrLogin(getVaultList);
    }, [apiCallOrLogin]),

    getVault: useMemo(() => {
      return apiCallOrLogin(getVault);
    }, [apiCallOrLogin]),

    postCreateVault: useMemo(() => {
      return apiCallOrLogin(postCreateVault);
    }, [apiCallOrLogin]),

    getVaultChildren: useMemo(() => {
      return apiCallOrLogin(getVaultChildren);
    }, [apiCallOrLogin]),

    getNodeChildren: useMemo(() => {
      return apiCallOrLogin(getNodeChildren);
    }, [apiCallOrLogin]),

    postCreateNode: useMemo(() => {
      return apiCallOrLogin(postCreateNode);
    }, [apiCallOrLogin]),

    getNode: useMemo(() => {
      return apiCallOrLogin(getNode);
    }, [apiCallOrLogin]),

    getNodeContentPayload: useMemo(() => {
      return apiCallOrLogin(getNodeContentPayload);
    }, [apiCallOrLogin]),

    postAddNewRevision: useMemo(() => {
      return apiCallOrLogin(postAddNewRevision);
    }, [apiCallOrLogin]),

    deleteNode: useMemo(() => {
      return apiCallOrLogin(deleteNode);
    }, [apiCallOrLogin]),

    deleteVault: useMemo(() => {
      return apiCallOrLogin(deleteVault);
    }, [apiCallOrLogin]),

    postRequestChallenge: useMemo(() => {
      return apiCallOrLogin(postRequestChallenge);
    }, [apiCallOrLogin]),
  };
};
