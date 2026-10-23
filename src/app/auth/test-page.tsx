import { Box, Button, Typography } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import { useState } from "react";
import { data } from "react-router";

export const AuthTestPage = () => {
  const [healthcheckResult, setHealthcheckResult] = useState("");
  const [credentialId, setCredentialId] = useState<Uint8Array | null>(null);

  // signup
  const [signupResponse, setSignupResponse] = useState<string | null>(null);

  // get email
  const [getEmailResponse, setGetEmailResponse] = useState<string | null>(null);

  // post user info
  const [postUserInfoResponse, setPostUserInfoResponse] = useState<any | null>(
    null,
  );

  // clear
  const onClear = () => {
    setHealthcheckResult("");
  };

  // healthcheck
  const onHealthcheck = () => {
    axios
      .get("/api/healthcheck")
      .then((res: AxiosResponse<string>) => {
        setHealthcheckResult(res.data);
      })
      .catch((_err) => {
        setHealthcheckResult("fail");
      });
  };

  // create passkey
  const onCreatePasskey = () => {
    if (credentialId) {
      return;
    }

    // random challenge
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const challengeBase64 = btoa(String.fromCharCode(...challenge));
    console.log("challenge(base64)", challengeBase64);

    // test user id
    const id = Uint8Array.from("test_user_id", (c) => c.charCodeAt(0));

    // credentail creation option
    const publicKey: PublicKeyCredentialCreationOptions = {
      challenge,
      rp: {
        name: "Minobox",
        id: "localhost",
      },
      user: {
        id,
        name: "user_name",
        displayName: "user_display_name",
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -36 },
        { type: "public-key", alg: -35 },
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: {
        residentKey: "required",
        userVerification: "required",
      },
      timeout: 600000,
    };
    console.log(publicKey);

    // create
    navigator.credentials
      .create({ publicKey })
      .then((res) => {
        if (res instanceof PublicKeyCredential) {
          setCredentialId(new Uint8Array(res.rawId));

          console.log(res.toJSON());

          // authenticatorData
          const base64url = res.toJSON().response.authenticatorData;
          const base64 =
            base64url.replace(/-/g, "+").replace(/_/g, "/") +
            "==".slice(0, (4 - (base64url.length % 4)) % 4);
          console.log("authenticatorData(base64)", base64);
          const authenticatorData = Uint8Array.fromBase64(base64);

          // authenticatorData
          console.log("authenticatorData", authenticatorData);

          // rpIdHash
          console.log("rpIdHash", authenticatorData.slice(0, 32));

          // flags
          console.log("flags", authenticatorData.slice(32, 33));

          // signCount
          console.log(
            "signCount",
            (authenticatorData[33] << 24) +
              (authenticatorData[34] << 16) +
              (authenticatorData[35] << 8) +
              authenticatorData[36],
          );

          // aaguid
          console.log("aaguid", authenticatorData.slice(37, 53));

          // credentialIdLength
          const credentialIdLength =
            (authenticatorData[53] << 8) + authenticatorData[54];
          console.log("credentialIdLength", credentialIdLength);

          // credentialId
          console.log(
            "credentialId",
            authenticatorData.slice(55, 55 + credentialIdLength),
          );

          // credentialPublicKey
          if (res.response instanceof AuthenticatorAttestationResponse) {
            console.log("credentialPublicKey", res.response.getPublicKey());
            console.log(
              "publicKeyAlgorithm",
              res.response.getPublicKeyAlgorithm(),
            );

            const publicKeyLength = res.response.getPublicKey()?.byteLength;
            console.log(
              "extension",
              authenticatorData.slice(
                55 + credentialIdLength + (publicKeyLength ?? 0),
              ),
            );
          }
        }
      })
      .catch((err) => {
        console.error(err);
      });
  };

  // use passkey
  const onUsePasskey = () => {
    // random challenge
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const challengeBase64 = btoa(String.fromCharCode(...challenge));
    console.log("challenge(base64)", challengeBase64);

    // credential request option
    const publicKey: PublicKeyCredentialRequestOptions = {
      challenge,
      rpId: "localhost",
      userVerification: "required",
      timeout: 60000,
      extensions: {
        prf: {
          eval: {
            first: new TextEncoder().encode("salt for first"),
          },
        },
      },
    };

    // get
    navigator.credentials
      .get({ publicKey })
      .then((res) => {
        if (res instanceof PublicKeyCredential) {
          console.log(res.toJSON());
          const base64url = res.toJSON().response.authenticatorData;
          const base64 =
            base64url.replace(/-/g, "+").replace(/_/g, "/") +
            "==".slice(0, (4 - (base64url.length % 4)) % 4);
          console.log("authenticatorData(base64)", base64);
          const authenticatorData = Uint8Array.fromBase64(base64);

          // authenticatorData
          console.log("authenticatorData", authenticatorData);

          // rpIdHash
          console.log("rpIdHash", authenticatorData.slice(0, 32));

          // flags
          console.log("flags", authenticatorData.slice(32, 33));

          // signCount
          console.log(
            "signCount",
            (authenticatorData[33] << 24) +
              (authenticatorData[34] << 16) +
              (authenticatorData[35] << 8) +
              authenticatorData[36],
          );

          const prfResult =
            res.toJSON().clientExtensionResults.prf?.results?.first ?? "";
          console.log("prfResult(base64)", prfResult);
        }
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const email = "k.watanabe.test1@proton.me";
  const token = "jTI4n3PM4zP-B0OpqUwijmd5-Y4xUX0cNLslvkI7yLI";
  const user_name = "test1";
  const onSignup = () => {
    axios
      .post("/api/auth/signup/request", {
        email,
      })
      .then((res) => {
        setSignupResponse(JSON.stringify(res.data));
      });
  };

  const onGetEmail = () => {
    axios
      .get("/api/auth/signup/get_email", {
        params: {
          token,
        },
      })
      .then((res) => {
        setGetEmailResponse(JSON.stringify(res.data));
      });
  };

  const onPostUserInfo = () => {
    axios
      .post("/api/auth/signup/verify_email", {
        token,
        email: "k.watanabe.test1@proton.me",
        user_name,
        display_name: "kazumi watanabe",
      })
      .then((res) => {
        setPostUserInfoResponse(res.data);
        console.log("postUserinfo", JSON.stringify(res.data));
      });
  };

  const onCompleteSignup = () => {
    const option = postUserInfoResponse;
    option.publicKey.extensions.prf = {
      eval: { first: new TextEncoder().encode("salt") },
    };

    navigator.credentials.create(option).then((res) => {
      if (res instanceof PublicKeyCredential) {
        const payload = res.toJSON();
        if (payload.clientExtensionResults.prf) {
          const prfResult = payload.clientExtensionResults.prf.results
            ?.first as string;
          delete payload.clientExtensionResults.prf.results;

          const sourceKeyData = new TextEncoder().encode(prfResult).buffer;
          crypto.subtle
            .importKey("raw", sourceKeyData, "HKDF", false, ["deriveKey"])
            .then((masterKey) => {
              const salt = new TextEncoder().encode("salt").buffer;
              const info = new TextEncoder().encode(
                "minobox:key-encryption-key:v1",
              ).buffer;
              crypto.subtle
                .deriveKey(
                  { name: "HKDF", hash: "SHA-256", salt, info },
                  masterKey,
                  { name: "AES-GCM", length: 256 },
                  false,
                  ["encrypt", "decrypt"],
                )
                .then((kek) => {
                  const iv = crypto.getRandomValues(new Uint8Array(12));
                  const passkeyName = new TextEncoder().encode("passkey_name");
                  crypto.subtle
                    .encrypt({ name: "AES-GCM", iv }, kek, passkeyName)
                    .then((encrypted_passkey_name) => {
                      const arrayBuffer = new Uint8Array(
                        encrypted_passkey_name,
                      );
                      const encrypted_passkey_name_base64 =
                        arrayBuffer.toBase64({
                          alphabet: "base64url",
                          omitPadding: true,
                        });

                      const userMasterKey = crypto.getRandomValues(
                        new Uint8Array(32),
                      );
                      const iv = crypto.getRandomValues(new Uint8Array(12));
                      crypto.subtle
                        .encrypt({ name: "AES-GCM", iv }, kek, userMasterKey)
                        .then((keyWrap) => {
                          console.log(
                            "keyWrap",
                            new Uint8Array(keyWrap).toBase64(),
                          );
                          axios
                            .post("/api/auth/signup/complete", {
                              token,
                              reg: payload,
                              key_wrap: new Uint8Array(keyWrap).toBase64({
                                alphabet: "base64url",
                                omitPadding: true,
                              }),
                              encrypted_passkey_name:
                                encrypted_passkey_name_base64,
                            })
                            .then((res) => {
                              console.log("response", res);
                              console.log(
                                "session token (base64)",
                                (
                                  res.data as Uint8Array<ArrayBuffer>
                                ).toBase64(),
                              );
                            });
                        });
                    });
                });
            });
        }
      }
    });
  };

  const onLogin = () => {
    axios.get("/api/auth/login/start", { params: { email } }).then((res) => {
      const token = res.data.token;
      const option = res.data.request_challenge_response;

      option.publicKey.allowCredentials = option.publicKey.allowCredentials.map(
        (item: any) => {
          item.id = Uint8Array.fromBase64(item.id, {
            alphabet: "base64url",
          });
          return item;
        },
      );

      navigator.credentials.get(option).then((reg) => {
        axios.post("/api/auth/login/finish", { token, reg }).then((res) => {
          console.log(res);
        });
      });
    });
  };

  return (
    <>
      <Typography variant="h3">auth test page</Typography>

      <Box className="p-2 border-2 border-r-2">
        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onHealthcheck}>
            health check
          </Button>
          <Typography variant="body1">
            {healthcheckResult ?? healthcheckResult}
          </Typography>
        </Box>

        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onCreatePasskey}>
            create passkey
          </Button>
        </Box>

        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onUsePasskey}>
            use passkey
          </Button>
        </Box>
      </Box>

      <Box className="p-2 border-2 border-r-2">
        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onSignup}>
            sign up
          </Button>
          <Typography variant="body1">
            {signupResponse ?? signupResponse}
          </Typography>
        </Box>

        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onGetEmail}>
            get email
          </Button>
          <Typography variant="body1">
            {getEmailResponse ?? getEmailResponse}
          </Typography>
        </Box>

        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onPostUserInfo}>
            post user info
          </Button>
        </Box>

        <Box className="p-2">
          <Button
            variant="contained"
            color="success"
            onClick={onCompleteSignup}
          >
            complete signup
          </Button>
        </Box>
      </Box>

      <Box className="p-2 border-2 border-r-2">
        <Box className="p-2">
          <Button variant="contained" color="success" onClick={onLogin}>
            login
          </Button>
        </Box>
      </Box>

      <Box className="p-2">
        <Button variant="outlined" color="secondary" onClick={onClear}>
          clear
        </Button>
      </Box>
    </>
  );
};
