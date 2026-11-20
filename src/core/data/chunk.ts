const CHUNK_SIZE = 2 ** 20;

export const u64NumberToUint8Array = (x: number) => {
  if (!Number.isSafeInteger(x) || x < 0) {
    throw new RangeError("64bit整数変換エラー");
  }

  const arr = new Uint8Array(8);
  for (let i = 7; i >= 0; i--) {
    arr.set([x % 256], i);
    x = Math.floor(x / 256);
  }

  return arr;
};

export const toChunks = (data: ArrayBuffer) => {
  const chunks: ArrayBuffer[] = [];
  for (let i = 0; i < Math.ceil(data.byteLength / CHUNK_SIZE); i++) {
    chunks.push(data.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE));
  }
  return chunks;
};

export const equalArrayBuffer = (a: ArrayBuffer, b: ArrayBuffer) => {
  const aBytes = new Uint8Array(a);
  const bBytes = new Uint8Array(b);

  if (aBytes.length !== bBytes.length) {
    return false;
  }

  return aBytes.every((value, index) => value === bBytes[index]);
};

export const serializeChunks = (chunks: ArrayBuffer[]) => {
  const totalSize =
    chunks.reduce((prev, current) => {
      return prev + current.byteLength + 8;
    }, 0) + 9;

  const data = new Uint8Array(totalSize);

  // version(1byte) + チャンク数(8byte)
  data.set(new Uint8Array([0]), 0); // version
  data.set(u64NumberToUint8Array(chunks.length), 1);

  // チャンクサイズ(8byte) + チャンクの繰り返しをdataに格納していく
  chunks.reduce((prev, chunk) => {
    // チャンクサイズ格納
    data.set(u64NumberToUint8Array(chunk.byteLength), prev);

    // チャンク格納
    data.set(new Uint8Array(chunk), prev + 8);

    return prev + chunk.byteLength + 8;
  }, 9);

  return data.buffer;
};

export const deserializeChunks = (data: ArrayBuffer) => {
  // チャンク数
  const chunkNumView = new DataView(data, 1, 8);
  const chunkNum = chunkNumView.getBigUint64(0, false);

  // デシリアライズ
  const array: ArrayBuffer[] = [];
  let idx = 9;
  for (let i = 0; i < chunkNum; i++) {
    const chunkSize = Number(new DataView(data, idx, 8).getBigUint64(0, false));
    array.push(data.slice(idx + 8, idx + 8 + chunkSize));
    idx += chunkSize + 8;
  }

  return array;
};

export const concatChunks = (array: ArrayBuffer[]) => {
  const totalSize = array.reduce((prev, current) => {
    return prev + current.byteLength;
  }, 0);

  const data = new Uint8Array(totalSize);
  let idx = 0;
  array.forEach((buf) => {
    if (buf.byteLength === 0) return;
    data.set(new Uint8Array(buf), idx);
    idx += buf.byteLength;
  });

  return data.buffer;
};

export interface HeaderChunkTypeV0 {
  version: number;
  chunkNum: number;
  dataIdBase64: string;
}
