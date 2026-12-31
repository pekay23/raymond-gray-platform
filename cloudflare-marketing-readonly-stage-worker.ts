// Deliberate protected marketing-only candidate. Never use the live DB/identity
// bindings, never accept writes, and never bypass the gate for static assets.
import handler from "./.open-next/worker.js";
import { withCloudflareRequestScope } from "./src/lib/cloudflare-request-scope";
import { STAGE_MARKETING_ASSETS } from "./src/lib/stage-marketing-assets";
import { safePath, safeImageRequest } from "./src/lib/stage-marketing-policy";

type FetchBinding = { fetch(request: Request): Promise<Response> };
type Env = Record<string, unknown> & {
  ASSETS: FetchBinding;
  IMAGES?: unknown;
  STAGING_ACCESS_TOKEN?: string;
  RG_STAGE_RELEASE_MODE?: string;
  RG_STAGE_LOCAL_ONLY?: string;
};
type Context = { waitUntil(promise: Promise<unknown>): void };
const stageHost = "raymond-gray-platform-staging.mazisiparkes.workers.dev";
const localOrigin = "http://127.0.0.1:3793";
const mode = "marketing-readonly";
const pages = new Set([
  "/", "/services", "/services/engineering", "/services/ifm",
  "/services/workplace", "/services/hospitality", "/services/residential",
  "/services/specialist", "/about", "/industries", "/contact", "/privacy",
  "/terms",
]);
const staticChunk = /^\/_next\/static\/[A-Za-z0-9_./-]+\.(?:js|css|woff2?|ttf|webp|png|svg|jpg|jpeg|avif|ico)$/i;
const assetPaths = new Set<string>(STAGE_MARKETING_ASSETS);
function securityHeaders(input?: Headers) {
  const h = new Headers(input);
  h.set("cache-control", "private, no-store, max-age=0");
  h.set("x-robots-tag", "noindex, nofollow");
  h.set("referrer-policy", "no-referrer");
  h.set("x-content-type-options", "nosniff");
  h.set("x-frame-options", "DENY");
  h.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  h.set("cross-origin-resource-policy", "same-origin");
  h.set("content-security-policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'none'; worker-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'");

  h.delete("set-cookie");
  h.delete("access-control-allow-origin");
  h.delete("access-control-allow-credentials");
  return h;
}
const deny = (status = 404) => new Response(null, { status, headers: securityHeaders() });
async function correctToken(presented: string | null, expected: string | undefined) {
  if (!presented || !expected || presented.length > 256 || expected.length > 256) return false;
  const encoder = new TextEncoder();
  const [a,b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(presented)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a), right = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}
function sanitizedHeaders(request: Request) {
  const result = new Headers();
  for (const name of ["accept", "accept-language", "user-agent", "range",
    "if-none-match", "if-modified-since", "rsc", "next-router-prefetch",
    "next-router-state-tree", "next-router-segment-prefetch", "next-url"]) {
    const value = request.headers.get(name);
    if (value && value.length <= 8192 && (name !== "next-url" || (value.startsWith("/") && !value.startsWith("//")))) result.set(name, value);
  }
  return result;
}
export default { async fetch(request: Request, env: Env, ctx: Context) {
  const url = new URL(request.url);
  const isLocal = env.RG_STAGE_LOCAL_ONLY === "1" && url.origin === localOrigin;
  if (env.RG_STAGE_RELEASE_MODE !== mode ||
      (!isLocal && (url.protocol !== "https:" || url.hostname !== stageHost || url.port !== "")) ||
      url.username || url.password) return deny();
  // The header is consumed here, before any path, asset, auth or renderer access.
  if (!await correctToken(request.headers.get("x-rg-staging-token"), env.STAGING_ACCESS_TOKEN)) return deny();
  const pathname = safePath(url.pathname);
  if (!pathname) return deny();
  if (!["GET", "HEAD"].includes(request.method)) return deny(405);
  if (/^\/(?:inquiries|ifm-archive)(?:\/|$)/i.test(pathname)) return deny(410);
  if (pathname === "/sw.js" || request.headers.get("service-worker") === "script") return deny();
  if (/^\/(?:api|admin|client|staff|technician|portal|auth|signin|sign-in)(?:\/|$)/i.test(pathname)) return deny();
  // Explicit legacy vehicle marketing redirect; never call the target.
  if (pathname === "/services/vehicle-repairs" || pathname.startsWith("/services/vehicle-repairs/")) {
    const suffix = pathname.slice("/services/vehicle-repairs".length);
    const redirect = new URL("https://vehicleservices.raymond-gray.org/");
    redirect.pathname = suffix || "/";
    const h = securityHeaders(); h.set("location", redirect.href);
    return new Response(null, { status: 308, headers: h });
  }
  const normalized = pathname.endsWith("/") && pathname !== "/" ? pathname.slice(0,-1) : pathname;
  const isAsset = assetPaths.has(pathname) || staticChunk.test(pathname);
  if (pathname === "/_next/image" && !safeImageRequest(url)) return deny();
  if (!pages.has(normalized) && !isAsset && pathname !== "/_next/image") return deny();
  const headers = sanitizedHeaders(request);
  const clean = new Request(url, { method: request.method, headers, redirect: "manual" });
  // Only the narrow stage-safe environment reaches OpenNext. No real DB URL,
  // SSO/service binding, token, cookie, external provider key or auth secret.
  const safeEnv = {
    ASSETS: env.ASSETS, IMAGES: env.IMAGES,
    RG_STAGE_RELEASE_MODE: mode, RG_RUNTIME: "cloudflare", BUILD_FOR_CLOUDFLARE: "1",
    NEXT_PUBLIC_RG_STAGE_NO_SW: "1",
    NEXT_PUBLIC_SITE_URL: url.origin, NEXT_PUBLIC_APP_URL: url.origin,
    NEXT_PUBLIC_DOMAIN: url.hostname,
    NEXT_PUBLIC_SUPABASE_URL: "https://example.invalid",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "synthetic-stage-unused",
    OIDC_ISSUER: "https://example.invalid",
  };
  return withCloudflareRequestScope(async () => {
    const result = isAsset ? await env.ASSETS.fetch(clean) : await handler.fetch(clean, safeEnv, ctx);
    return new Response(result.body, { status: result.status, statusText: result.statusText,
      headers: securityHeaders(result.headers) });
  }, promise => ctx.waitUntil(promise));
} };
