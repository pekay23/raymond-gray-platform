import { generateSecret as otpGenerateSecret, generateURI } from "otplib";
import QRCode from "qrcode";
import {
  createHmac,
  createCipheriv,
  createDecipheriv,
  scryptSync,
  randomBytes,
} from "node:crypto";

const ISSUER = "Raymond Gray";
const DIGITS = 6;
const PERIOD = 30;

function base32Decode(secret: string): Buffer {
  const cleaned = secret.replace(/=+$/, "").toUpperCase();
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits: number[] = [];
  for (const ch of cleaned) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) throw new Error("Invalid base32 character");
    bits.push(...Array.from({ length: 5 }, (_, i) => (idx >> (4 - i)) & 1));
  }
  const bytes: number[] = [];
  for (let i = 0; i + 7 < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    bytes.push(byte);
  }
  return Buffer.from(bytes);
}

function truncateToDigits(hs: Buffer): number {
  const offset = hs[hs.length - 1] & 0x0f;
  const code =
    ((hs[offset] & 0x7f) << 24) |
    ((hs[offset + 1] & 0xff) << 16) |
    ((hs[offset + 2] & 0xff) << 8) |
    (hs[offset + 3] & 0xff);
  return code % 10 ** DIGITS;
}

function generateHOTP(secret: string, counter: Buffer): string {
  const key = base32Decode(secret);
  const hmac = createHmac("sha1", key);
  hmac.update(counter);
  const hs = hmac.digest();
  const val = truncateToDigits(hs);
  return val.toString().padStart(DIGITS, "0");
}

export function generateSecret(): string {
  return otpGenerateSecret();
}

export function generateOTPAuthURL(secret: string, email: string): string {
  return generateURI({
    strategy: "totp",
    secret,
    issuer: ISSUER,
    label: email,
  });
}

export async function generateQRCodeDataURL(secret: string, email: string): Promise<string> {
  const otpauth = generateOTPAuthURL(secret, email);
  return QRCode.toDataURL(otpauth, { width: 256, margin: 2 });
}

/* ── Secret encryption at rest (AES-256-GCM) ──
 * The key is derived from NEXTAUTH_SECRET so no new env var is needed.
 * Stored values are prefixed with ENC_PREFIX; decryptSecret() passes legacy
 * plaintext secrets (enrolled before encryption) through unchanged so existing
 * 2FA users keep working. Re-encryption happens naturally on next setup. */
const ENC_PREFIX = "enc:v1:";

function getEncryptionKey(): Buffer {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET (or AUTH_SECRET) is required to encrypt TOTP secrets.");
  }
  return scryptSync(secret, "totp-secret-encryption", 32);
}

/** Encrypt a TOTP secret for storage. */
export function encryptSecret(secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return (
    ENC_PREFIX +
    [iv.toString("base64"), tag.toString("base64"), ciphertext.toString("base64")].join(":")
  );
}

/** Decrypt a stored TOTP secret, passing legacy plaintext through unchanged. */
export function decryptSecret(stored: string): string {
  if (!stored.startsWith(ENC_PREFIX)) return stored; // legacy plaintext
  const [ivB64, tagB64, ctB64] = stored.slice(ENC_PREFIX.length).split(":");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(ctB64, "base64")), decipher.final()]).toString("utf8");
}

export function verifyToken(token: string, secret: string): boolean {
  try {
    // Try current, previous, and next time step (window = ±1)
    for (const offset of [0, -1, 1]) {
      const c = Buffer.alloc(8);
      const counterVal = Math.floor(Date.now() / 1000 / PERIOD) + offset;
      c.writeBigUInt64BE(BigInt(counterVal));
      const candidate = generateHOTP(secret, c);
      if (candidate === token) return true;
    }
    return false;
  } catch {
    return false;
  }
}