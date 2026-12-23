# Raymond Gray Cloudflare deployment

The active GitHub Actions workflow is `.github/workflows/cloudflare.yml`.
It runs frozen Bun installs, Prisma generation, TypeScript, ESLint, the standard
Vitest and independent Bun migration fixtures, a sanitized OpenNext production
build, and a separate static IFM Pages export. Only a push to main can deploy.
PRs execute the checks/builds, not production deploys.

## Platform Worker
Worker: `raymond-gray-platform`. Production config: `wrangler.production.jsonc`.
The deployment script validates the exact production account, hostname bindings,
native single daily cron, Hyperdrive binding, Auth service and the names/types
of required secrets. It uploads a new version without altering live triggers,
validates its runtime bindings, promotes that exact version, and checks public
marketing, archive, service pages, sign-in, and the anonymous dashboard guard.
A genuine regression can roll back to the previous verified version; HTTP
403 from a hosted CI checker is surfaced as an explicit independent-public-smoke
warning, with exact deployed version/commit, required binding types and built
marketing image hashes independently verified by the deployment script. An
inconclusive public smoke is never represented as a passed public test. No Vercel deployment or build integration remains.

GitHub Actions secret: `CLOUDFLARE_API_TOKEN`. Nonsecret variables:
`CLOUDFLARE_ACCOUNT_ID` and `RG_PRODUCTION_SUPABASE_PUBLISHABLE_KEY`.
The latter is the public client key used in the sanitized build; no database,
auth, Resend, webhook, IoT or other production runtime credentials are uploaded
to GitHub. Required Worker runtime secrets remain encrypted in Cloudflare:
CRON_SECRET, IOT_WEBHOOK_SECRET, NEXTAUTH_SECRET,
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET,
PREFLIGHT_TOKEN, RESEND_API_KEY, WEBHOOK_SECRET. The production DB uses
the PLATFORM_DB Hyperdrive binding; direct DATABASE_URL is forbidden in the
live Worker. SECONDARY_DATABASE_URL is intentionally empty.

Existing email calls use the existing notifications@raymond-gray.org sender;
EMAIL_FROM is a recommended but unused warning variable, not a new sender.
Web push VAPID, Google Sheets integration, Upstash, and AI-provider environment
credentials are optional and currently not bound at the Worker. Push and Sheets
features no-op gracefully when unconfigured, rate limit uses its in-memory
fallback, AI can use existing DB-managed provider settings. No new provider
credentials are invented or rotated by the CI pipeline.

## IFM marketing archive and static Pages
Main app keeps old IFM marketing at `/ifm-archive` and
`/ifm-archive/services`, noindex, secondary footer access. Existing
`/services/ifm` and Technical Services routes stay intact.

`node scripts/build-ifm-static.mjs` creates `dist/ifm-static` from the same
archive source, only public images/fonts, explicitly no API, portal, auth,
customer data, middleware or runtime secrets. Its allowed local routes are
`/` and `/services/`; other service/contact links point to the main site.
GitHub may deploy it to the direct-upload Pages project `raymond-gray-ifm`
when the nonsecret variable `RG_IFM_PAGES_ENABLED=1`. The intended IFM
custom domain is `ifm.raymond-gray.org`. The Pages domain was attached only
after verified Pages deployment and HTTPS/asset/route checks; the main-site
IFM division links now target that verified domain. Existing main-app IFM
archive and service routes remain available.

## Cross-repository integration gate
The standard `bun run test` runs Vitest and all self-contained Cloudflare
fixtures in their required isolated Bun processes. The realistic synthetic
cron + parent API integration tests additionally require local PGlite fixture
dependencies and explicit paths to the sibling repos and synthetic schema.
Run them separately with `bun run test:cloudflare:integration` after setting
RG_FIXTURE_AUTH_PACKAGE, RG_FIXTURE_SCHEMA_SQL, RG_FIXTURE_VEHICLE_REPO and
RG_FIXTURE_REMOTE_REPO to the corresponding isolated fixture paths. These tests
must not connect to production. They are not silently omitted from the release
verification: local release validation runs both before commit.
