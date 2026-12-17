import { useCallback } from "react";
import { useKey } from "@/contexts/key-context";
import { decodeBase64 } from "@/core/crypto/base64";

export const useWebAuthnOption = () => {
  const { setPasskeyKey } = useKey();

  const addPrfExtension = useCallback(
    (
      option:
        | PublicKeyCredentialCreationOptions
        | PublicKeyCredentialRequestOptions,
    ) => {
      option.extensions = {
        ...option.extensions,
        prf: {
          eval: {
            first: new TextEncoder().encode("minobox:key-derivation-key:v1"),
          },
        },
      };

      return option;
    },
    [],
  );

  const deletePrfExtension = useCallback(
    async (
      reg: RegistrationResponseJSON | AuthenticationResponseJSON,
    ): Promise<
      [
        ArrayBuffer,
        ArrayBuffer,
        RegistrationResponseJSON | AuthenticationResponseJSON,
      ]
    > => {
      if (reg.clientExtensionResults.prf?.results) {
        // prf結果を抽出
        const prfBase64 = reg.clientExtensionResults.prf.results.first;
        const prf = decodeBase64(prfBase64);
        delete reg.clientExtensionResults.prf.results; // prf結果はバックエンドに送らないために削除

        // パスキーのクレデンシャルID抽出
        const credIdBase64 = reg.rawId;
        const credId = decodeBase64(credIdBase64);

        return [prf, credId, reg];
      } else {
        setPasskeyKey(null);
        throw Error("パスキー鍵の取得に失敗しました");
      }
    },
    [setPasskeyKey],
  );

  const deriveAndSetPasskeyKey = useCallback(
    async (prf: ArrayBuffer, credId: ArrayBuffer) => {
      // prf結果からkekを導出しコンテキストに登録
      const kdk = await crypto.subtle.importKey("raw", prf, "HKDF", false, [
        "deriveKey",
      ]);
      const salt = new TextEncoder().encode("minobox:salt");
      const info = new TextEncoder().encode("minobox:key-encryption-key:v1");
      const passkeyKey = await crypto.subtle.deriveKey(
        { name: "HKDF", hash: "SHA-256", salt, info },
        kdk,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"],
      );
      setPasskeyKey({ key: passkeyKey, passkeyCredId: credId });

      return passkeyKey;
    },
    [setPasskeyKey],
  );

  return {
    addPrfExtension,
    deletePrfExtension,
    deriveAndSetPasskeyKey,
  };
};
