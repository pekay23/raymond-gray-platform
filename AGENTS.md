# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Commands

This project uses **bun** (not npm). Both `bun.lock` and `package-lock.json` exist — prefer bun.
*Note: Do NOT use `bun --bun next dev` or `bunx --bun` for Next.js scripts — it breaks HMR/Turbopack. Use `bun run dev`.*

```bash
bun run dev          # Dev server: next dev --turbo, 3GB heap
bun run build        # prisma generate && next build --webpack (4GB heap). NOTE: build uses --webpack, dev uses --turbo
bun run lint         # ESLint (flat config, eslint.config.mjs)
bun run test         # Vitest (all tests once)
bunx vitest run tests/api/auth-guards.test.ts   # Run a single test file
bunx prisma generate # Regenerate client after schema changes (Prisma 7 does NOT auto-generate on db push)
bunx prisma db push  # Push schema to the database (uses the SESSION pooler — see below)
bunx prisma studio   # DB GUI
bun scripts/backfill-user-display-ids.ts  # Backfill RGUS-xxxxx displayIds (run with `bun`, NOT `bunx tsx` — see note)
```

**After a schema change, restart `bun run dev`** — the Prisma client is a `globalThis` singleton that survives HMR, so a running dev server keeps the *old* client and throws `Unknown argument` until restarted.

**One-off scripts that import `@/lib/prisma`:** run with **`bun scripts/foo.ts`**, not `bunx tsx`. ESM hoists the prisma import above any `dotenv.config()` call (so `@/lib/env` validation fails), and `tsx` runs under Node without bun's auto-`.env` loading. `bun` loads `.env`/`.env.local` automatically and runs TS natively.

### Database connection strings (migrations vs runtime)
`.env` has three Supabase URLs. **`DATABASE_URL` is the transaction pooler (port 6543, `pgbouncer=true`) — it CANNOT run DDL, so `prisma db push`/`migrate` hang on it.** Migrations must use the **session pooler** (`SUPABASE_SESSION_URL`, port 5432). `prisma.config.ts` (CLI-only datasource) already prefers `SUPABASE_SESSION_URL` + appends `sslmode=require`, so plain `bunx prisma db push` works. The runtime client is unaffected — it builds its own `@prisma/adapter-pg` in `src/lib/prisma.ts` (prefers the session URL, strips `sslmode`, connects with `rejectUnauthorized:false`). If `db push` ever hangs, the DB is almost never "paused" — it's the wrong URL.

**Gates before declaring work done:** `bunx tsc --noEmit` (0 errors) · `bun run lint` (0 errors; ~25 warnings are expected, mostly the generated `public/sw.js`) · `bun run test` · `bun run build`. **`tsc` is the source of truth, not the IDE.**

### lucide-react gotcha (will cost you a build)
`lucide-react@1.14.0` is pinned and its **type resolution rejects some icons that appear in the `.d.ts`** — importing them passes the editor but fails `tsc`/`build`. Known-bad here: `Scan`, `QrCode`, `Building2`, `Banknote`, `Pencil`, `CloudOff`, `RefreshCw`, `WifiOff`, `CalendarClock`, `UserCheck`. Use working equivalents: `Grid`, `Building`, `Receipt`/`Wallet`, `Edit2`, `AlertCircle`, `RefreshCcw`, `Calendar`, `Check`. If a build fails on a missing lucide export, swap the icon — don't fight the types.

### set-state-in-effect lint rule
`react-hooks/set-state-in-effect` errors (not warnings) on a `setState` called synchronously in a `useEffect` body. Either move the set into an async callback / lazy `useState` initializer, or — matching existing code — add `// eslint-disable-next-line react-hooks/set-state-in-effect` (see `PasskeySecurityCard`, `PropertySelector`).

## Architecture

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Prisma 7 (via `@prisma/adapter-pg`, NOT the Neon adapter) · **Supabase** (Postgres + Auth + RLS + Realtime + Storage). Neon is a backup datasource only.

**Route groups:**
- `src/app/(marketing)/` — public site
- `src/app/(portal)/` — authenticated portals: `admin`, `technician`, `client`, `staff`, plus `portal/*` (shared client-facing pages e.g. equipment QR)
- `src/app/api/` — API routes (admin / technician / client / public / auth)

### Auth (Supabase Auth — NextAuth was removed)
- `src/lib/auth.ts` exposes **`auth()`**, which returns a **NextAuth-shaped session** (`session.user.{id,role,name,email,...}`) so existing call sites keep working. It reads the Supabase session and the `public.User` profile.
- `src/utils/supabase/{client,server,middleware}.ts` are the Supabase clients. `src/lib/auth.config.ts` is the edge-safe subset.
- `middleware.ts` gates routes by role using `app_metadata.{role,status}` (mirrored into Supabase auth metadata so the edge can read it without a DB call). Non-`APPROVED` users are blocked. Keep `ROUTE_ROLES`, the matcher, and `safePrefixes` in sync when adding portal sections.
- **Roles (5):** `SUPER_ADMIN`, `ADMIN`, `STAFF`, `TECHNICIAN`, `CLIENT` (Prisma `enum Role`). Post-login destination is role-based — keep `destinationForRole()` in `src/app/signin/actions.ts` in sync with `getRoleDashboard()` in `middleware.ts`.
- **SUPER_ADMIN impersonation is an intentional backdoor**, not a bug. `auth()` honors the `impersonate_id` cookie **only when the real signed-in user is SUPER_ADMIN**, swapping to the target profile and setting `originalAdminId`. Do not "fix" this as a consent issue.
- **2FA:** custom TOTP (`src/lib/totp.ts`, HOTP via `node:crypto` + otplib) and WebAuthn passkeys (`@simplewebauthn/*`). The TOTP secret is **encrypted at rest** (AES-256-GCM keyed from `NEXTAUTH_SECRET`; legacy plaintext secrets are read transparently via an `enc:v1:` prefix). 2FA login signs out after the password step and only re-establishes the session after the code verifies (see `signin/actions.ts`). Disabling 2FA re-verifies a current code.
- **RLS is deny-by-default on every public table.** New tables/queries must account for policies; `auth()`/role checks in routes are the app-layer guard on top.

### API route conventions (`src/lib/api-helpers.ts`)
- `apiSuccess(data, status?)` → `{ success: true, data }`
- `apiError(message, status, error?)` → `{ error, details? }` (details suppressed in production; note **no** `success:false` flag)
- `requireRole(role)` / `requireAuth()` → `{ session }` or `{ error: NextResponse }`. Pattern: `const r = await requireRole("ADMIN"); if ("error" in r) return r.error;`
- `requireStaffCapability(cap)` → same shape, but gates estate-ops routes shared between ADMIN and STAFF (ADMIN/SUPER_ADMIN always pass; STAFF gated by department — see Access model). Use this on estate-ops APIs instead of `requireRole("ADMIN")`.
- `getPaginationParams(req)` → `{ page, limit, skip }` (limit default 20, capped 100)

### Access model — roles + staff capabilities + super-admin invisibility
- **`src/lib/staff-access.ts`** is the single source for STAFF authorization. A `Capability` (`estate`/`work-orders`/`pm`/`dispatch`/`assets`/`finance`/`people`/`reports`/`messages`/`directory`/`id-card`) maps to `staffDepartment` (`finance`/`hr`/`legal`/`procurement`/`phone_ops`/`other`, plus a default = full estate-ops). `canAccess(role, dept, cap)` and `staffCapabilities(dept)` drive **both** the staff nav (`getPortalConfig`) and the API guard (`requireStaffCapability`). Server-component estate pages gate themselves with `canAccess(...)` and redirect on fail.
- STAFF reaches estate-ops pages via **`/staff/*` wrappers** that re-export the `/admin/*` page (e.g. `staff/work-orders/page.tsx`); middleware gates `/admin` to admins only, so never link STAFF to `/admin/*`.
- **SUPER_ADMIN is invisible** to every non-super viewer: exclude it from any user listing/count/picker via `HIDDEN_ROLES` (`src/lib/types.ts`) or by querying specific roles. Audited surfaces: `admin/users`, `universal-search`, `staff/directory`, dispatch, estate-dashboard, `verify-staff`. SUPER_ADMIN itself still sees/does everything.

### Multi-property scoping
Admin/STAFF estate-ops views scope to a property (a `Facility`) or "All". `PropertySelector` (client) writes the `rg_property` cookie + `router.refresh()`; server reads it via `getSelectedPropertyId()` / `propertyWhere(id)` (`src/lib/property-filter.ts`); route handlers can also read `?propertyId`. "All" = no filter.

### Data layer (repository pattern — partially adopted)
- `src/server/data/` repositories (direct Prisma); `src/server/services/` business logic. Many routes still call Prisma directly — new business logic should follow repo → service → route.
- Prisma client is a singleton in `src/lib/prisma.ts`. Generated client lives at `src/generated/prisma/` (do not edit) — import from `@/generated/prisma/client`. Schema: `prisma/schema.prisma`.

### AI (provider-agnostic, DB-managed)
- **`src/lib/ai.ts`** is the single AI entry point: `generateAIText()` / `generateAIJson<T>()` try providers in order (Gemini → OpenRouter → OpenAI, all OpenAI-compatible except Gemini's native API) until one returns. Always provide a deterministic fallback (see `ai/classify` keyword classifier, `ai/report` rule-based recs) so features work with no key. `isAIConfigured()` / `activeAIProvider()` are async.
- Config resolves **DB-first, env-fallback**: admins manage provider/keys/models in **Settings → Infrastructure** (`AiProviderSettings` + `/api/admin/settings/ai`); keys are encrypted at rest via **`src/lib/crypto.ts`** (`encryptString`/`decryptString`, AES-256-GCM, `enc:v1:` prefix, separate scrypt salt from TOTP). Env vars (`AI_PROVIDER`, `GOOGLE_AI_API_KEY`, `OPENROUTER_API_KEY`, etc.) are the fallback. Never log or return raw keys (the GET returns masked previews only).

### Encryption helpers
Two AES-256-GCM helpers keyed off `NEXTAUTH_SECRET`, **different scrypt salts** so they never share a key: `src/lib/totp.ts` (`encryptSecret`/`decryptSecret`, 2FA secrets) and `src/lib/crypto.ts` (`encryptString`/`decryptString`, app secrets like AI keys). Both pass non-`enc:v1:` (legacy plaintext) values through unchanged.

### Presence / on-site check-in
Technicians check in via `CheckInControl` → `/api/technician/checkin`, which **geofences server-side** (Haversine vs `Facility.lat/long`, 300m radius; `manualOverride` when GPS is poor or the facility has no coords). One open `CheckIn` (`checkOutAt = null`) at a time = currently on site; surfaced in `staff/directory` and the dispatch board. New tables need RLS enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`) — Prisma `db push` does NOT enable it.

## Portal UI architecture

All portals share one shell, configured per role:
- `src/components/portal/portal-config.ts` defines `adminConfig`/`clientConfig`/`technicianConfig`/`staffConfig` (nav sections, dashboard path, accent). `getPortalConfig(type, staffDepartment)` resolves the active config. **Add nav destinations here**, not in the shell.
- `PortalShell` composes: desktop `PortalSidebar` (collapsible, `hidden lg:flex`), `MobileSheet` drawer, `PortalHeader` (sticky; breadcrumbs on desktop, portal name + auto **back button** on mobile, command palette `Ctrl/Cmd+K`, notifications), `MobileBottomNav` (thumb-zone nav, mobile only — its "More" is the single drawer trigger), and `EdgeSwipeBack` (left-edge swipe → `router.back()`).
- Build pages from the portal primitives: `KpiCard`, `PageHeader` (supports `backHref`), `SectionCard`, `Pagination` (+ `usePagination` hook for client-side paging of already-loaded lists).

### Responsive / mobile conventions (enforced)
- Touch targets ≥ 44px — handled globally via a `@media (pointer: coarse)` rule scoped to `.rg-portal` in `globals.css`; desktop stays compact. Don't hand-size every button.
- **Tables:** desktop `<Table>` wrapped in `hidden md:block` + a `md:hidden` card list rendering the same data (see `admin/companies`, `equipment`, `inquiries`, `inventory`, `users`). New list pages should follow this; for tables inside a ternary `else` branch, wrap the table + cards in a fragment.
- Breakpoints 375 / 768 / 1024 / 1440; transitions 150–300ms; SVG icons only (never emoji); `cursor-pointer` on interactive elements; visible focus states; contrast ≥ 4.5:1.
- **Pagination is hybrid (implemented):** heavy server-paginated lists use the `usePaginatedList` hook (debounced query, keeps prior data during refetch) + `<Pagination>` + `<ListLoadingBar>` (needs a `relative` parent) — see `admin/work-orders`, `equipment`, `inquiries`, `users`. Backward-compatible APIs return the full array when no `?page` is sent. Lighter already-loaded lists still use the client-side `usePagination`.

### Colors — use tokens, respect the status palette
- Semantic tokens exist with `-foreground` pairs: `primary` (teal #025575), `accent` (coral #C95B55), plus `warning`/`success`/`info`/`destructive`/`secondary`. Use these for decorative/semantic UI — not raw Tailwind colors (`amber-500`, `emerald-600`, etc.).
- **`src/lib/status-colors.ts`** is the single source for domain status badges (`statusBadgeClasses()`, `getRoleStyle()`); it deliberately uses a **multi-hue palette** to distinguish many statuses — do not flatten it to brand colors. Similarly, `ServiceDashboard`'s per-service-area `accentMap` is intentional wayfinding (and supplies recharts hex).
- Dark mode via next-themes; theme singleton stored in DB (`ThemeConfig`), defaults in `src/lib/theme-defaults.ts`.

## Marketing section kit
The public site composes from a data-driven library in `src/components/marketing/sections/` (`PageHero`, `SectionIntro`, `SplitFeature`, `FeatureGrid`, `PillarRows`, `ProcessTimeline`, `ImageBand`, `CalloutSlab`, `StatStrip`, `_shared.tsx` → `Cta`/`CtaButton`/`CtaRow`). Compose pages from these rather than hand-rolling.
- Brand styling uses `rg-*` classes in `src/app/globals.css` (`rg-btn`, `rg-btn-filled`, `rg-btn-outline`, `rg-btn-accent`, `rg-btn-light`); CTA `variant` maps to these.
- Self-hosted **Gotham** fonts in `src/app/fonts/` and `fonts/` (Gotham has **no 600 weight**). Path alias `@/*` → `src/*`.
- Retired pages are parked under `src/app/(marketing)/services/secret-vault/` — not linked in nav; don't restore without confirmation.
- Marketing copy comes only from `raymond-gray-handoff/project/uploads`. Some contact emails are portal-only and must never be shown publicly (see auto-memory).

## Key patterns
- Forms: React Hook Form + Zod schemas in `src/lib/validations/`
- Email via Resend (`src/lib/email.ts`, `src/lib/resend.ts`); Supabase auth SMTP also routes through Resend
- Maps: Leaflet/react-leaflet, CartoDB tiles, Photon geocoding
- Multi-domain config `src/lib/domain-config.ts`; Google Sheets sync `src/lib/google-sheets.ts`; job IDs `src/lib/job-id.ts`; env validation `src/lib/env.ts`
- shadcn/ui in `src/components/ui/` (`components.json`); Radix primitives. Radix `Dialog`/`Sheet` need a description — add `<DialogDescription>` or `aria-describedby={undefined}` to avoid console warnings.

## Status & docs
`docs/HANDOFF.md` is the living status/gates doc (read it first for current state and known-open items). Other useful docs: `docs/CHANGELOG.md`, `docs/KNOWN_ISSUES.md`, `docs/plans/` (incl. `SMART_ESTATE_PORTAL_PLAN.md` — the estate-ops/FM roadmap). Run `bun run docs:html` to regenerate styled HTML for every `docs/**/*.md` into `docs/html/`.

## Git
Branch off `main` before committing; only commit/push when asked.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
