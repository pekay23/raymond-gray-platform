import { describe, expect, it } from "vitest";
import {
  issueSharedAuthLinkIntent,
  verifySharedAuthLinkIntent,
} from "../../src/lib/shared-auth-link";

const secret = "unit-test-secret-that-is-not-used-outside-tests";
const now = 1_800_000_000_000;

describe("shared Auth account linking intent", () => {
  it("accepts an untampered short-lived intent for its platform user", () => {
    const token = issueSharedAuthLinkIntent("platform-user-1", secret, now);
    const verified = verifySharedAuthLinkIntent(token, secret, now + 1_000);

    expect(verified?.userId).toBe("platform-user-1");
    expect(verified?.expiresAt).toBe(now + 10 * 60 * 1000);
  });

  it("rejects a changed payload or signature", () => {
    const token = issueSharedAuthLinkIntent("platform-user-1", secret, now);
    const [payload, signature] = token.split(".");
    const changedPayload = Buffer.from(
      JSON.stringify({ userId: "platform-user-2", issuedAt: now, expiresAt: now + 10 * 60 * 1000, nonce: "x".repeat(32) })
    ).toString("base64url");

    expect(verifySharedAuthLinkIntent(`${changedPayload}.${signature}`, secret, now)).toBeNull();
    expect(verifySharedAuthLinkIntent(`${payload}.${"A".repeat(signature.length)}`, secret, now)).toBeNull();
  });

  it("rejects expired, future-issued, and wrong-secret intents", () => {
    const token = issueSharedAuthLinkIntent("platform-user-1", secret, now);

    expect(verifySharedAuthLinkIntent(token, secret, now + 10 * 60 * 1000)).toBeNull();
    expect(verifySharedAuthLinkIntent(token, "a-different-test-secret", now)).toBeNull();

    const futureToken = issueSharedAuthLinkIntent("platform-user-1", secret, now + 60_000);
    expect(verifySharedAuthLinkIntent(futureToken, secret, now)).toBeNull();
  });
});
