import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SHARED_AUTH_PROVIDER_ID = "raymond-gray";
export const SHARED_AUTH_LINK_COOKIE = "rg_shared_auth_link";
export const SHARED_AUTH_LINK_TTL_MS = 10 * 60 * 1000;

type LinkIntent = {
  userId: string;
  issuedAt: number;
  expiresAt: number;
  nonce: string;
};

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function hasSharedAuthConfig() {
  return Boolean(process.env.OIDC_ISSUER && process.env.OIDC_CLIENT_ID && process.env.OIDC_CLIENT_SECRET);
}

export function issueSharedAuthLinkIntent(userId: string, secret: string, now = Date.now()) {
  const intent: LinkIntent = {
    userId,
    issuedAt: now,
    expiresAt: now + SHARED_AUTH_LINK_TTL_MS,
    nonce: randomBytes(24).toString("base64url"),
  };
  const payload = Buffer.from(JSON.stringify(intent)).toString("base64url");
  return `${payload}.${signature(payload, secret)}`;
}

export function verifySharedAuthLinkIntent(token: string, secret: string, now = Date.now()): LinkIntent | null {
  const [payload, providedSignature, ...extra] = token.split(".");
  if (!payload || !providedSignature || extra.length > 0) return null;

  const expectedSignature = Buffer.from(signature(payload, secret), "base64url");
  const actualSignature = Buffer.from(providedSignature, "base64url");
  if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<LinkIntent>;
    if (
      typeof parsed.userId !== "string" || !parsed.userId ||
      typeof parsed.issuedAt !== "number" || typeof parsed.expiresAt !== "number" ||
      typeof parsed.nonce !== "string" || parsed.nonce.length < 16 ||
      parsed.issuedAt > now + 30_000 || parsed.expiresAt <= now ||
      parsed.expiresAt - parsed.issuedAt !== SHARED_AUTH_LINK_TTL_MS
    ) return null;
    return parsed as LinkIntent;
  } catch {
    return null;
  }
}
