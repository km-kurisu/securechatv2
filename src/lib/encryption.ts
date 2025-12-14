const IV_LENGTH = 12;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const ensureCrypto = () => {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("Web Crypto API is unavailable in this environment");
  }
};

const concatPayload = (iv: Uint8Array, encrypted: ArrayBuffer) => {
  const cipherBytes = new Uint8Array(encrypted);
  const combined = new Uint8Array(IV_LENGTH + cipherBytes.length);
  combined.set(iv, 0);
  combined.set(cipherBytes, IV_LENGTH);
  return combined;
};

const splitPayload = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  const iv = bytes.slice(0, IV_LENGTH);
  const data = bytes.slice(IV_LENGTH);
  return { iv, data };
};

const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
};

const base64ToArrayBuffer = (value: string) => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

export const generateSymmetricKey = async () => {
  ensureCrypto();
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  const base64 = await exportKeyToBase64(key);
  return { key, base64 };
};

export const importKeyFromBase64 = async (base64: string) => {
  ensureCrypto();
  const buffer = base64ToArrayBuffer(base64);
  return crypto.subtle.importKey("raw", buffer, "AES-GCM", true, ["encrypt", "decrypt"]);
};

export const exportKeyToBase64 = async (key: CryptoKey) => {
  ensureCrypto();
  const buffer = await crypto.subtle.exportKey("raw", key);
  return arrayBufferToBase64(buffer);
};

export const encryptText = async (plaintext: string, key: CryptoKey) => {
  ensureCrypto();
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(plaintext));
  return arrayBufferToBase64(concatPayload(iv, encrypted).buffer);
};

export const decryptText = async (ciphertext: string, key: CryptoKey) => {
  ensureCrypto();
  const bytes = base64ToArrayBuffer(ciphertext);
  const { iv, data } = splitPayload(bytes);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return decoder.decode(decrypted);
};

export const encryptFile = async (file: File | Blob, key: CryptoKey) => {
  ensureCrypto();
  const buffer = await file.arrayBuffer();
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, buffer);
  const combined = concatPayload(iv, encrypted);
  return new Blob([combined], { type: "application/octet-stream" });
};

export const decryptFile = async (cipherBlob: Blob | ArrayBuffer, key: CryptoKey) => {
  ensureCrypto();
  const buffer =
    cipherBlob instanceof ArrayBuffer ? cipherBlob : await cipherBlob.arrayBuffer();
  const { iv, data } = splitPayload(buffer);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
};
