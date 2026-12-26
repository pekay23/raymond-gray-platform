# Protected marketing-readonly stage — candidate for review

This change is local-only until separately reviewed. It is based on exact
Platform main 75a9476ee93125f621fd3cf3bbda1ffd4615b87d; do not merge, push or
deploy it without user approval. Existing functional stage and production
remain untouched. A future release of this mode would intentionally replace
functional-stage behaviour (including auth and fixture POSTs) with protected
marketing-only reads. It is not a functional-stage parity rollout.

## Protection and target

Target: raymond-gray-platform-staging on its exact existing HTTPS Workers.dev
hostname. No custom domain, previews or cron. The candidate config preserves,
without reading or resending values, the existing encrypted binding names:
AUTH_SECRET, NEXTAUTH_SECRET, DATABASE_URL, OIDC_CLIENT_SECRET,
OIDC_AUTH_STAGE_GATE_TOKEN, STAGING_ACCESS_TOKEN, and exact AUTH_IDENTITY ->
raymond-gray-auth-staging service. None of those is a plaintext var.
Existing functional-stage credential and DB role provenance is unverified;
do not infer stage data safety from these names. The renderer is explicitly
passed a synthetic safe environment with no real DB, auth, identity-service
or provider credential. The wrapper config disables automatic process.env
population and importable raw environment. The application denies Prisma
adapters in the explicit readonly mode. The build uses a synthetic loopback DB
only at build time and stage-only dummy public provider configuration.

Host and hashed token checks occur before asset/renderer access; all non-read
methods, every API, sign-in/portal/admin/client/staff/technician, SW and unknown
public routes deny. Approved marketing assets are exact committed paths and
Next generated chunks (not source maps); image optimizer accepts only a known
local image path with bounded dimensions/quality. Request cookies, auth, gate,
forwarded host, provider and other non-allowlisted headers are dropped.
Responses are private/no-store/noindex, cookies stripped, CSP self-only
connections/images/fonts/scripts/styles, no workers, frames or form actions.
External division links remain navigation links; the worker never follows
them. Vehicle repairs legacy path returns 308 to the vehicle homepage.
IFM archive and existing Technical Services route are preserved.

## Verification (no cloud credentials and no publish)
Run frozen lockfile install, typecheck, lint and tests on a clean exact checkout.
`node scripts/build-cloudflare-marketing-stage.mjs --readonly-stage` builds
using synthetic inputs. `node scripts/verify-platform-marketing-stage.mjs`
starts Workerd on 127.0.0.1:3793, generates a disposable local token, removes
all live account/service/secret bindings from its local copy, performs HTTP
checks, then shuts down and cleans local config. The proposed stage verification
workflow is manual/PR-path only; no deployment commands, CF token or production
public key. Actual desktop/mobile browser verification is a separate release
review gate, with token injection scoped strictly to loopback and other requests
blocked.

Verified locally in the isolated exact-source scratch: frozen lockfile install,
fresh OpenNext build + final Workerd dry-run, pure URL policy tests, 35 automated
local Workerd HTTP boundary checks; additional fresh desktop/mobile browser
verification on homepage, service catalogue, Technical Services, IFM service,
contact, IFM archive/home/catalogue (each 200, all visible images decoded, zero
JS errors/horizontal overflow/SW/external requests). Wrong Host/absent and wrong
token denied; API contact/booking/support POST 405 before application; portals,
sign-in, SW and unknown assets 404; vehicle redirect 308 exact target.

## Future release approval and rollback
Before a live stage version upload, get explicit approval that marketing-readonly
mode disables existing functional stage login and fixture APIs, verify exact live
stage target and all required binding names/types (no value read), tag upload
to exact reviewed commit, ensure no custom domain/preview/cron changes or
production targets. Keep prior verified stage version for rollback and never
replace or rotate any credential. The local config and verification workflow
intentionally have no cloud upload path. Functional fixture grant/schema
provenance and testing with synthetic-only data are separate requirements,
as is any email-based Cloudflare Access hostname/policy.
