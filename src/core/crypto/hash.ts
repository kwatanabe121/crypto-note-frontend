export const hash = async (data: ArrayBuffer) => {
  return crypto.subtle.digest("SHA-256", data);
};
