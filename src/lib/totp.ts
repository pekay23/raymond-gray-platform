import { generateSecret as otpGenerateSecret, generateURI } from "otplib";
import QRCode from "qrcode";
import { createHmac } from "node:crypto";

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