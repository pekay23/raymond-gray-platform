// Synthetic sessions must never reopen the archived platform portal.
import { test, expect, mock } from "bun:test";
import { NextRequest } from "next/server";
import { encode } from "next-auth/jwt";

const secret = "synthetic-platform-proxy-fixture-secret-never-use-in-production-123456789";
const origin = "https://fixture.invalid", cookieName = "__Secure-authjs.session-token";
mock.module("@/lib/prisma", () => ({ prisma: new Proxy({}, { get() { throw new Error("Unexpected database access"); } }) }));
process.env.AUTH_SECRET = secret;
process.env.NEXTAUTH_SECRET = secret;
process.env.AUTH_URL = origin;
process.env.NEXTAUTH_URL = origin;
delete process.env.OIDC_ISSUER;
delete process.env.OIDC_CLIENT_ID;
delete process.env.OIDC_CLIENT_SECRET;

test("archived portal redirects all sessions to VMMS and rejects legacy writes", async () => {
  const { proxy } = await import("../src/proxy");
  for (const role of [undefined, "CLIENT", "STAFF", "TECHNICIAN", "ADMIN", "SUPER_ADMIN"]) {
    const token = role ? await encode({ secret, salt: cookieName, token: { sub: "synthetic-user", role, status: "APPROVED" } }) : undefined;
    for (const path of ["/signin", "/auth/signup", "/auth/reset-password", "/portal", "/admin/dashboard", "/staff/dashboard", "/technician/dashboard", "/client/dashboard"]) {
      const request = new NextRequest(origin + path, { headers: token ? { cookie: cookieName + "=" + token } : {} });
      const response = await proxy(request, {} as never);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("https://vmms.raymond-gray.org/");
    }
  }
  const write = await proxy(new NextRequest(origin + "/admin/vehicle-bookings", { method: "POST" }), {} as never);
  expect(write.status).toBe(405);
  const api = await proxy(new NextRequest(origin + "/api/admin/vehicle-bookings", { method: "PATCH" }), {} as never);
  expect(api.status).toBe(410);
  const inquiry = await proxy(new NextRequest(origin + "/inquiries/123"), {} as never);
  expect(inquiry.status).toBe(410);
  const session = await proxy(new NextRequest(origin + "/api/auth/session"), {} as never);
  expect(session.status).toBe(410);
}, { timeout: 15000 });
