import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function key() {
  const bytes = Buffer.from(process.env.ENCRYPTION_KEY ?? "", "base64");
  if (bytes.length !== 32) {
    throw new Error("ENCRYPTION_KEY must be 32 bytes in base64. See .env.example.");
  }
  return bytes;
}

// Layout: 12-byte nonce, 16-byte authentication tag, encrypted data.
export function encrypt(data: Uint8Array) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), nonce);
  const body = Buffer.concat([cipher.update(data), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), body]);
}

export function decrypt(data: Uint8Array) {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key(),
    data.subarray(0, 12),
    { authTagLength: 16 },
  );
  decipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]);
}

export const encryptText = (text: string) =>
  encrypt(Buffer.from(text)).toString("base64");

export const decryptText = (text: string) =>
  decrypt(Buffer.from(text, "base64")).toString();
