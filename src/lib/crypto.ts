/**
 * Generic symmetric encryption for application secrets stored at rest
 * (e.g. AI provider API keys in SystemSettings).
 *
 * AES-256-GCM with a key derived from NEXTAUTH_SECRET, so no new env var is
 * required. Encrypted values are prefixed with ENC_PREFIX; `decryptString`
 * passes any non-prefixed (legacy/plaintext) value through unchanged.
 *
 * This is deliberately separate from the TOTP secret helpers in src/lib/totp.ts
 * (different scrypt salt → different key) so the two concerns never share a key.
 */
import { createCipheriv, createDecipheriv, scryptSync, randomBytes } from "node:crypto";

const ENC_PREFIX = "enc:v1:";

function getEncryptionKey(): Buffer {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET (or AUTH_SECRET) is required to encrypt application secrets.");
  }
  return scryptSync(secret, "app-secret-encryption", 32);
}

/** Encrypt a string for storage. Returns an `enc:v1:`-prefixed token. */
export function encryptString(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return (
    ENC_PREFIX +
    [iv.toString("base64"), tag.toString("base64"), ciphertext.toString("base64")].join(":")
  );
}

/** Decrypt a stored value, passing legacy/plaintext values through unchanged. */
export function decryptString(stored: string): string {
  if (!stored.startsWith(ENC_PREFIX)) return stored;
  try {
    const [ivB64, tagB64, ctB64] = stored.slice(ENC_PREFIX.length).split(":");
    const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivB64, "base64"));
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(ctB64, "base64")), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

/** True if a value looks like it was produced by `encryptString`. */
export function isEncrypted(value: string | null | undefined): boolean {
  return typeof value === "string" && value.startsWith(ENC_PREFIX);
}

/** Mask a secret for display, showing only the last `visible` characters. */
export function maskSecret(plaintext: string, visible = 4): string {
  if (!plaintext) return "";
  if (plaintext.length <= visible) return "•".repeat(plaintext.length);
  return "••••" + plaintext.slice(-visible);
}
