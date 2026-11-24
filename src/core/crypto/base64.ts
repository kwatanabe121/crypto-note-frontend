export const decodeBase64 = (base64str: string) => {
  const data = Uint8Array.fromBase64(base64str, {
    alphabet: "base64url",
  }).buffer;

  return data;
};

export const encodeBase64 = (data: ArrayBuffer) => {
  const base64 = new Uint8Array(data).toBase64({
    alphabet: "base64url",
    omitPadding: true,
  });

  return base64;
};
