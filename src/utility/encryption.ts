export const mergeIvAndEncData = (iv: ArrayBuffer, encData: ArrayBuffer) => {
  const ivArray = new Uint8Array(iv);
  const ivSizeArray = new Uint8Array([ivArray.byteLength]);
  const encDataArray = new Uint8Array(encData);

  const merged = new Uint8Array(
    1 + ivArray.byteLength + encDataArray.byteLength,
  );
  merged.set(ivSizeArray, 0);
  merged.set(ivArray, 1);
  merged.set(encDataArray, 1 + ivArray.byteLength);

  return merged.buffer;
};

export const extractIvAndEncData = (
  data: ArrayBuffer,
): [ArrayBuffer, ArrayBuffer] => {
  const dataArray = new Uint8Array(data);

  const ivSize = dataArray[0];
  const iv = dataArray.slice(1, ivSize + 1).buffer;
  const encData = dataArray.slice(ivSize + 1, dataArray.byteLength).buffer;

  return [iv, encData];
};

export const encrypt = async (data: ArrayBuffer, key: CryptoKey) => {
  const iv = crypto.getRandomValues(new Uint8Array(12)).buffer;
  const encData = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data,
  );

  return mergeIvAndEncData(iv, encData);
};

export const decrypt = async (data: ArrayBuffer, key: CryptoKey) => {
  // ivと暗号を分離
  const [iv, encData] = extractIvAndEncData(data);

  return await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, encData);
};
