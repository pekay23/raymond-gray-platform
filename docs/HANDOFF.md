# Current platform portal boundary

The platform portal is archived at the request boundary. Public portal links lead to the VMMS subdomain. Legacy portal routes redirect to VMMS and legacy APIs are denied. The corporate public site and public vehicle booking, tracking and pricing remain available.

Vehicle operations, vehicle HR and vehicle client billing belong to VMMS. Estate operations remain reserved for a future dedicated system. The legacy source and records are retained. The owner confirmed a fresh start with no current production data. No historical transfer is required. See [Legacy portal archive](LEGACY_PORTAL_ARCHIVE.md) for the optional archive process and fresh setup guidance.

The changes are local. No production migration, data transfer, deployment or push has been performed. Review release configuration and legacy API consumers before activation.

# Raymond Gray Portal — Implementation Status & Handoff

> This is a dated handoff snapshot. Its test results and completion claims are not current verification; rerun the relevant checks for the revision you are using.

_Last updated: 2026-05-28. **Gates now ALL GREEN: `bunx tsc --noEmit` 0 errors · `bun run lint` 0 errors (25 warnings) · `bun run test` 7/7 · `bun run build` green.** See the audit section directly below — the older snapshot's "all green / lint fixed / 2FA done" claims were inaccurate at the time and have since been genuinely resolved._

## Back-nav + recommended follow-ups (2026-05-28, session 2)

- **Back navigation on all portal sub-pages** — `PortalHeader` now renders an automatic back button on any non-root page (derived from the portal's nav config; root/dashboard pages don't get one), so every `new`/`[id]`/detail page can return. `router.back()`. Also fixed the latent `PageHeader.backHref` (it was accepted but never rendered).
- **Edge-swipe-to-go-back** — new `EdgeSwipeBack` (mounted in `PortalShell`): a left-edge (<28px) rightward swipe triggers `router.back()`, for touch + standalone-PWA where the browser gesture is unavailable.
- **Dialog a11y warnings cleared** — added `aria-describedby={undefined}` (Radix-sanctioned opt-out for self-describing form dialogs) to all 11 admin `DialogContent`s (companies, companies/[id], equipment, inventory, shifts, tasks, users, PublishedIdCardsTable).
- **Pagination (client-side)** — new `usePagination` hook + `Pagination` component (clamps during render, no setState-in-effect). Applied to `companies`, `equipment`, `inquiries`, `inventory`. `users` and `vehicle-bookings` already had pagination. Caps rendered DOM rows (mobile perf); server-side payload reduction remains the documented upgrade in `PAGINATION_PLAN.md`.
- **DB**: `prisma db push` ran clean — already in sync (notification index present).
- Note: page-level **status badges** for domain statuses (company `ACTIVE/PROSPECT`, equipment `OPERATIONAL/DOWN`) were left as inline maps — they're not in the central `status-colors.ts` `STATUS_MAP`; routing them through the helper would require extending it (cosmetic, deferred).

## Mobile / responsive + brand + a11y pass (2026-05-28)

Worked over the whole `(portal)` after another agent's feature commit (`fd96a6a`). All gates green after.

**Mobile ergonomics (systemic — affects every portal page)**
- New thumb-zone **bottom nav** (`MobileBottomNav`, wired into `PortalShell`): 4 primary destinations + "More" (opens the drawer). Mobile/tablet only; desktop keeps the sidebar.
- **44px touch targets** via a single `@media (pointer: coarse)` rule in `globals.css` scoped to `.rg-portal` (lifts the `Button` primitive + form controls on touch devices only; desktop stays compact).
- **Safe-area insets** on the sticky header + bottom nav (`env(safe-area-inset-*)`); `<main>` gets `pb-24` on mobile so the bar never covers content.
- `PageHeader` action row now wraps on narrow screens.

**Nav cleanup (2026-05-28, follow-up)**
- Removed the redundant top-left hamburger on mobile — the bottom-nav **"More" is now the single drawer trigger**.
- Breadcrumbs are **desktop-only**; the mobile header shows the portal name for context.

**Responsive list pages** — added the `hidden md:block` table + `md:hidden` card pattern to `admin/companies`, `equipment`, `inquiries`, `inventory`, `updates` (per-row `ConfirmModal`s consolidated to one shared modal). `admin/users`, `admin/vehicle-bookings`, `admin/discovery` already had mobile views. Detail pages (`client/requests/[id]`, `technician/jobs/[id]`, `vehicle-jobs/[id]`) use 2-col label/value tables — already mobile-friendly, left as-is.

**Security**
- TOTP secret **encrypted at rest** (AES-256-GCM, key derived from `NEXTAUTH_SECRET`; legacy plaintext passes through via an `enc:v1:` prefix so existing 2FA users keep working). Decrypt wired into setup/verify/login-verify/disable + `completeTwoFactorLogin`.
- **Disable now re-verifies identity** — `/api/auth/totp/disable` requires a valid current code; `TotpSecurityCard` prompts for it.
- Bonus: stop-impersonation redirect fixed (homepage → `/admin/dashboard`).

**Brand tokens** — decorative off-brand colors mapped to semantic tokens: impersonation banner (`accent`), offline/sync chips (`warning`/`info`), security cards, tech/inquiry type badges, updates CTA + publish state, `ServiceDashboard` success metrics, `LiveMap` markers (`primary`/`info`/`destructive`), `technician-monitor`, `FiscalControls`, `AssignTech`, `StatusToggle`. **Preserved by design:** the multi-hue `status-colors.ts` palette and `ServiceDashboard`'s per-service-area `accentMap` (wayfinding + recharts hex).

**A11y** — `aria-label`s added to icon-only buttons across companies/discovery/technician-monitor/updates/passkeys; `MobileSheet` got a `SheetDescription` (clears a Radix dialog warning).

**Logo** — sidebar `<img>` → `next/image` with `priority` and intrinsic ratios; rendered size unchanged.

**Perf** — added composite `Notification @@index([userId, createdAt])` for the notification-center query. **Run `bunx prisma db push` to apply.** Remaining `/api/notifications` latency (~1.7s in dev) is dev→remote-Supabase round-trips (`auth()` profile lookup + query), not the query itself.

**Still open (documented, not done)**
- **Pagination** for heavy admin tables — full design in `docs/plans/PAGINATION_PLAN.md` (not implemented; tables currently load all rows + client-filter).
- **Admin form-dialog descriptions** — `companies`, `companies/[id]`, `equipment`, `inventory`, `shifts`, `tasks`, `users`, `PublishedIdCardsTable` dialogs still emit the dev-only `aria-describedby` warning when opened (add a `DialogDescription` to each).
- Page-level status colors (e.g. `client/requests/[id]`, `billing`, `hse`) could adopt `statusBadgeClasses()` for consistency.
- `prisma db push` pending for the new index.

## ⚠ Independent audit & corrections (2026-05-27)

A full audit found the tree was **NOT green** as the snapshot further below claimed — `bun run build`, `bunx tsc --noEmit`, and `bun run test` were all FAILING. Fixed (all three now pass):

**Build / types / tests (were broken)**
- 7 invalid lucide-react icons — this install rejects `Scan`, `QrCode`, `Building2`, `Banknote`, `Pencil`, `CloudOff`, `RefreshCw` (tsc is the oracle, regardless of what the `.d.ts` appears to export). Replaced with valid `Grid` / `Building` / `Save` / `Edit2` / `AlertCircle` / `RefreshCcw` in `admin/equipment`, `portal/equipment/scan`, `admin/invoices/[id]`, `admin/settings`, `admin/tasks`, `components/portal/PageHeader`.
- `api/admin/settings/finance/route.ts` imported `getSession` (not exported) → `auth`.
- `src/lib/rate-limit.ts`'s `import "server-only"` broke the entire vitest suite → installed `server-only` + aliased it to `tests/stubs/server-only.ts` in `vitest.config.ts`.

**Security (critical)**
- **2FA was bypassable.** `authenticate()` ran `signInWithPassword` (sets the live session) then returned `requiresTwoFactor` WITHOUT signing out — anyone with the password was already authenticated; the TOTP prompt was cosmetic. Fixed: `authenticate()` now `signOut()`s when 2FA is required; `completeTwoFactorLogin(email, password, token)` re-establishes the session ONLY after verifying the code (sign-in page passes the password).
- **`/portal/*` was publicly exposed** — `/portal/equipment/[id]` is a server page querying equipment/company/task data with no auth, and `/portal` wasn't in the middleware matcher. Fixed: added `/portal` to `ROUTE_ROLES` (any approved role), the matcher, and `safePrefixes`.
- **Passkey login 404'd** (redirected to nonexistent `/portal/dashboard`) → `passkey/login-verify` now returns a role-based `redirectTo`; sign-in page uses it.
- Aligned `signin/actions.ts` role routing with middleware (`SUPER_ADMIN`→/admin, `STAFF`→/staff).

**Verified correct — no change needed:** impersonation (`auth()` only honors `impersonate_id` when the *real* user is `SUPER_ADMIN`), TOTP enable/verify/disable (auth-gated, code validated before enabling), passkey WebAuthn (atomic challenge consumption, user-binding, `requireUserVerification`, counter update, magic-link→`verifyOtp` session), invoices route (`requireRole("ADMIN")`), RLS (all 26 public tables enabled), Prisma schema in sync with Supabase.

**Lint — now fixed (2026-05-28)**
- Root cause of the crash was the `brace-expansion: ^5.0.6` entry in `package.json` `overrides` (named-export-vs-callable-default conflict with `minimatch@3`'s `expand`). Removed it + reinstalled → lint runs.
- Cleared the 17 real errors: `no-explicit-any` fixed properly (catch blocks → `unknown` + `instanceof Error` narrowing; `SectionCard` dropped `| any`; `equipment/scan` scanner typed as `Html5QrcodeScanner`; invoice page got an `InvoiceData` interface; `IdCardGenerator.digitalCard` typed as Prisma `DigitalIdCard`; users-sort vars → `unknown`); `useNetworkStatus` rewritten with `useSyncExternalStore` (kills the set-state-in-effect cascade, SSR-safe); `IdCardGenerator`'s prop-sync effect got a scoped `eslint-disable` with rationale; `qr-scanner` `handleVerification` moved above its effect via `useCallback`; `useOfflineQueue` `intervalId` → `const`. Generated `public/sw.js` added to ESLint ignores.
- Two more lucide icons that fail tsc here surfaced during the build gate and were swapped: `Pencil`→`Edit2` (`PublishedIdCardsTable`), `Banknote`→`Receipt` (`client/reports`). (`Banknote` specifically is rejected by this install's type resolution even though it appears in the `.d.ts`.)
- 25 warnings remain (mostly `no-unused-vars` / unused-expression in the generated SW) — non-blocking.

**Throwaway root scripts — deleted (2026-05-28)**
- Removed untracked junk that broke tsc/lint and was never part of the app: `scratch_query.ts` + `scratch_query.js` (one-off DB query probes), `update.js` (a one-off codemod that had already rewritten the technician jobs pages), and **`gemma_api.py`** (the throwaway that hardcoded a live Google API key `AIzaSyA-…` + invalid model `gemma-4-26b-a4b-it`). The file is gone from the working tree; it was never committed so it is not in git history — but **rotate that key anyway** since it was exposed locally.

**Still open — needs your action (not fixed)**
- Minor hardening (optional): TOTP secret stored plaintext; `totp/disable` doesn't re-verify identity.

---

## 0. Continuation snapshot (2026-05-24)

Work completed in this continuation (2026-05-26):
- **TOTP 2FA** implemented across all three portals. Users can enable 2FA in Settings via QR code scan with Google Authenticator/Authy. Sign-in flow updated: after password validation, users with 2FA enabled are prompted for a 6-digit code. Files created: `src/lib/totp.ts`, `src/components/portal/TotpSecurityCard.tsx`, 5 API routes under `src/app/api/auth/totp/`. Files modified: `src/app/signin/actions.ts`, `src/app/signin/page.tsx`, all three portal settings pages, `prisma/schema.prisma` (added `twoFactorSecret` + `twoFactorEnabled` fields). Dependencies: `otplib`, `qrcode`, `@types/qrcode`.
- **Gemma API script** created at `gemma_api.py` using the `google-genai` SDK v2.6.0. Calls `gemma-4-26b-a4b-it` via Google AI Studio API key. Note: the old `google-generativeai` package is deprecated and `gemma-7b-it` is no longer available.
- **Docs and CLAUDE.md updated** to reflect all recent changes.

Previous continuation (2026-05-24):
- Phase 5 portal shell/nav is complete: admin IA was restructured into Overview / Work / Companies-Facilities / People & Techs / Fleet / Reports / Settings; technician/client navs were trimmed; header/sidebar chrome was calmed; command palette was added with `Ctrl/Cmd+K`; notifications center was upgraded; `/api/admin/universal-search` now covers inquiries, vehicle bookings, users, companies, equipment, and tasks.
- Admin Users edit flow now exposes company/base-facility assignment. Files touched: `src/app/(portal)/admin/users/page.tsx`, `src/app/api/admin/users/route.ts`, `src/lib/validations/users.ts`.
- Technician portal now surfaces assigned FM `Task`s on `/technician/jobs` and the technician dashboard. Added `src/components/portal/TechnicianTaskActions.tsx` and `PATCH /api/technician/tasks/[id]/status`.
- Legacy inquiry and vehicle booking admin PATCH routes now publish realtime `job:status` events.
- Quality audit follow-up: admin user role/status changes now sync back to Supabase Auth `app_metadata`; middleware now blocks non-`APPROVED` users from portal routes; deleting an app user now revokes the linked Supabase Auth account; several icon-only controls gained accessible labels.

Verification state:
- **2026-05-26:** `bun run build` compiles with zero TypeScript errors. TOTP API routes confirmed in the build manifest: `/api/auth/totp/setup`, `/api/auth/totp/verify`, `/api/auth/totp/disable`, `/api/auth/totp/login-challenge`, `/api/auth/totp/login-verify`.
- Phase 5 had `bunx tsc --noEmit` and `bun run build` green.
- During this continuation, `bunx tsc --noEmit` initially found two issues: missing `taskStatusActions` on service jobs and missing Lucide `PauseCircle`. Both were patched.
- Latest rerun after the quality audit fixes: `bunx tsc --noEmit`, `bun run test`, and `bun run build` all exited cleanly on 2026-05-24.
- The dependency-resolution crash that blocked `bun run lint` is fixed by removing `package-lock.json`, standardizing on Bun, reinstalling from `bun.lock`, and pinning ESLint to the compatible 9.x major. `bun run lint` now runs and reports real source findings rather than missing modules.

Phase 6 prep:
- Supabase docs were checked before RLS planning. Current guidance: use `TO authenticated` plus ownership predicates, prefer `(select auth.uid())` inside policies, do not authorize from user-editable metadata, and storage upsert needs `INSERT` + `SELECT` + `UPDATE` policies.
- `supabase migration new phase6_hardening` was attempted but the Supabase CLI is not installed/available (`supabase` command not recognized). No Phase 6 migration/schema/RLS files were intentionally created yet.
- Suggested next RLS approach: create a non-exposed helper schema, for example `private`, with narrowly scoped auth helper functions based on `User.authId`, then write role/company/assignment policies without recursive `User` table policy checks.

This document is for **other agents/devs to pick up remaining work** and for a **later implementation review**. Read the "Gotchas" section before writing any code — several non-obvious constraints will bite you otherwise.

---

## 1. How to run & verify

```bash
bun run dev              # localhost:3000
bun run build            # prod build (also the real type-check for app code)
bunx tsc --noEmit        # type-check INCLUDING tests/ (build excludes tests)
bun run test             # vitest
bunx prisma generate     # REQUIRED after any schema change (db push does NOT auto-generate in Prisma 7)
bunx prisma db push      # apply schema to Supabase (add --accept-data-loss for new unique constraints)
```

One-off scripts (kept in `prisma/` as a record of the migration — idempotent, safe to re-run):
- `bun prisma/migrate-to-supabase.ts` — copied Neon → Supabase data (already done).
- `bun prisma/import-auth-users.ts` — created Supabase Auth users from `User` rows, importing bcrypt hashes.
- `bun prisma/enable-rls.ts` — enables RLS on all tables. **Add any NEW table here and re-run.**
- `bun prisma/seed-fm.ts` — sample companies/facilities/equipment/skills/tasks.
- `bun prisma/seed.ts` — base users (passwords all `123`) + news.

Test logins (password `123`): `admin@raymondgray.com`, `tech@raymondgray.com`, `client@raymondgray.com`.

---

## 2. Architecture (current truth — supersedes older docs)

**All-in on Supabase.** Neon is retained only as backup (`NEON_DATABASE_URL`).

- **DB:** Supabase Postgres via Prisma using **`@prisma/adapter-pg`** (NOT the Neon adapter). See `src/lib/prisma.ts` — it strips `sslmode` and sets `ssl: { rejectUnauthorized: false }` because Supabase's pooler cert isn't CA-trusted. `DATABASE_URL` = Supabase **session pooler** (`...pooler.supabase.com:5432?sslmode=require`).
- **Auth:** **Supabase Auth replaced NextAuth.** `src/lib/auth.ts` exports `auth()` (React-cached) returning a **NextAuth-shaped session** (`session.user.{id(cuid), authId, role, status, name, email, emailVerified}`) so the ~53 existing `auth()` consumers were untouched. It **auto-provisions** a `CLIENT` profile for new OAuth/first-time users and links existing emails. `User.authId` (UUID) ↔ `auth.users.id`; role/status are mirrored to JWT `app_metadata.{role,status}`. Admin/service client: `src/lib/supabase/admin.ts`.
- **Middleware:** `middleware.ts` (repo root) reads the Supabase session + gates by `app_metadata.role` and `app_metadata.status === "APPROVED"`.
- **Auth flows:** signin (`src/app/signin/actions.ts`), signup (`src/app/api/auth/signup/route.ts`), forgot/reset (`src/app/auth/forgot-password`, `.../reset-password`), and `src/app/auth/callback/route.ts` (code exchange for confirm/recovery/OAuth). Old token routes removed.
- **Realtime (free):** `src/lib/realtime/events.ts` = `CHANNELS` + `publishEvent()` (serverless REST broadcast). `src/hooks/useRealtimeChannel.ts` (broadcast), `src/hooks/usePresence.ts` (presence). Supabase clients: `src/utils/supabase/{server,client,middleware}.ts`.
- **Storage:** `src/lib/supabase/storage.ts` (`uploadToBucket`). Buckets must be created in the dashboard: `avatars`, `company-logos`, `equipment-docs`, `job-photos`.
- **Brand:** Gotham self-hosted (`src/app/fonts/Gotham-*.woff2`, wired in `src/app/layout.tsx`). Palette/tokens in `src/app/globals.css` (single source of truth): teal `#025575`, coral `#C95B55`, navy `#1B314C`, slate `#5F7081`, silver `#D1D4D8`. **Two themes only** (light/dark), toggle in `src/components/portal/ThemeToggle.tsx`.
- **Portal primitives:** `src/components/portal/{KpiCard,PageHeader,SectionCard}.tsx`. Reuse these for any new portal page.
- **API conventions:** `requireRole("ADMIN")` / `requireAuth()` + `apiError()` from `src/lib/api-helpers.ts`; or the inline `auth()` guard. Dynamic route params are async: `{ params }: { params: Promise<{ id: string }> }`.

---

## 3. ⚠ Gotchas (READ BEFORE CODING)

1. **lucide-react (this version) is missing many icons.** Confirmed **NOT exported:** `Building2`, `Package`, `CalendarClock`, `Tags`, `Send`, `Boxes`. Use `Building`, `HardDrive`, `Calendar`, `Tag`, etc. When in doubt, reuse an icon already imported elsewhere, or `bunx tsc --noEmit` will catch it.
2. **Gotham has no 600 weight.** Avoid `font-semibold` for brand-critical text — use `font-bold` (700), `font-medium` (500), or `font-normal` (400).
3. **Prisma 7 `db push` does not generate the client.** Always run `bunx prisma generate` after, or you'll get "Unknown argument" runtime errors.
4. **`tsc` vs `build` scope:** `bunx tsc --noEmit` checks `tests/` too and can surface stale `.next/types` errors after route deletions (run `bun run build` to regenerate). `bun run build` type-checks app code only.
5. **Tested API routes must keep return type `Promise<NextResponse>`.** `tests/api/auth-guards.test.ts` calls handlers directly; using `requireRole` on a *tested* route changed inference and broke the test, so `src/app/api/admin/technicians/route.ts` deliberately uses the inline `auth()` guard. Keep tested routes on the inline pattern (or update the test).
6. **RLS is deny-by-default on every table; Prisma (postgres owner) bypasses it.** The browser does NOT read app tables via supabase-js yet (only auth/realtime/storage), so no granular policies exist. Before adding any client-direct `supabase.from('table')` read, add policies. **New table → add it to `prisma/enable-rls.ts` and re-run.**
7. **Don't reintroduce the multi-preset theme system.** Two themes only. `src/app/api/admin/settings/theme/route.ts` + `src/lib/theme-defaults.ts` are dead and slated for removal (Phase 6).
8. **Companies are optional.** Not every client is a company — individuals (one-off service) have `User.companyId = null`. `Task.companyId`, `Equipment.companyId` are all nullable. Keep company assignment optional in any new UI.
9. **Env:** `.env` has `DATABASE_URL` (Supabase), `NEON_DATABASE_URL`, `SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`. `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Scripts that need the public URL must load BOTH files (`dotenv` only loads `.env` by default — see the seed scripts).
10. **Vercel Hobby Plan Limits:** Vercel Hobby accounts limit cron jobs to running once per day (e.g., `0 0 * * *`). Using a more frequent expression (like `*/15 * * * *`) in `vercel.json` will cause Vercel deployments to be completely rejected. If more frequent crons are needed, use an external service (GitHub Actions/cron-job.org) or upgrade to Vercel Pro.

---

## 4. DONE (verified)

- **Foundation:** light/dark brand theme + toggle; primitives; admin/technician/client dashboards rebuilt on brand.
- **Supabase migration:** DB moved (data preserved); Auth swapped (8 users, OAuth provisioning, signin/signup/forgot/reset/callback); RLS baseline on all 20 tables.
- **Phase 1 (compliance):** `/privacy` + `/terms` pages, linked from footer + signin, in sitemap. OAuth profile auto-provisioning. Email strategy = Resend (see §6).
- **Phase 2 (brand):** Gotham self-hosted; palette regenerated; no Avenir/Lato/old-coral left.
- **Phase 3 (accounts backbone):** `Company`/`Facility`/`Equipment` models; APIs `src/app/api/admin/{companies,facilities,equipment}`; admin **Companies list** (`/admin/companies`) + **Company profile** (`/admin/companies/[id]`, add facility/equipment) + **Asset register** (`/admin/equipment`); client **My Facilities** rebuilt (real data for corporate, service-activity for individuals).
- **Phase 4 (operations):** `Task`/`Skill`/`Shift` models; APIs `src/app/api/admin/{tasks,skills,shifts}` + `technicians/[id]` (skill/station tagging); **Work Orders board** (`/admin/tasks`, create + inline assign/status + **live broadcast refetch**); **Skill Categories** (`/admin/skills`, CRUD + tap-to-tag technicians); **Shift Rota** (`/admin/shifts`); **technician live location** (`TechLocationShare` on tech dashboard → `LiveTechnicians` panel on `/admin/technician-monitor` via Supabase Presence).
- Nav updated (`src/components/portal/portal-config.ts` → "Clients & Operations" section).
- **Phase 5 (portal IA + shell):** admin IA restructured into Overview / Work / Companies-Facilities / People & Techs / Fleet / Reports / Settings; technician/client navs trimmed; command palette added; notifications center upgraded; universal search broadened.
- **Phase 3/4 continuation fixes:** admin Users edit flow now assigns company/base facility; technician dashboard/jobs now surface assigned FM `Task`s with status updates; legacy inquiry and vehicle-booking status changes publish realtime `job:status` events.

---

## 5. LEFT TO DO (actionable)

### A. Owner/dashboard actions (NOT code — for the project owner)
- Supabase → **Auth → SMTP = Resend** (`smtp.resend.com:465`, user `resend`, pass = Resend API key, from `no-reply@raymond-gray.org`); verify `raymond-gray.org` in Resend (SPF/DKIM/DMARC).
- Supabase → **Auth → URL config** redirect allowlist must include `/auth/callback` (owner said done).
- Supabase → **Google provider** + the sign-in/up buttons (owner is doing this; backend provisioning is ready).
- Supabase → create **Storage buckets**: `avatars`, `company-logos`, `equipment-docs`, `job-photos` (+ policies).
- Legal review of `/privacy` + `/terms` copy.

### B. Phase 3/4 polish (remaining code — APIs already exist, UI gaps)
- **Edit** flows: Company PATCH UI, Facility/Equipment PATCH UI (only create+delete are wired in the UI; `PATCH /api/admin/{companies,facilities,equipment}/[id]` all exist).
- **Task detail / checklist / comments:** `Task.checklist` (Json) exists but isn't surfaced; no comments model yet.
- **Dispatch filters:** the Work Orders board doesn't yet filter technicians by skill/availability/proximity (data is all there: `technicians` API returns `skills` + active counts; `usePresence` gives live location).
- **Distance-to-site / ETA:** `LiveTechnicians` lists coordinates only. Wire presence into the Leaflet `LiveMap` and compute haversine distance to the assigned task's facility (`Facility.latitude/longitude`).
- **Storage uploads:** wire `uploadToBucket` into company-logo and equipment-doc/photo forms + avatar upload (replaces the old "image URL" text fields).

### C. Phase 5 — Portal nav IA + shell chrome (DONE)
- Completed in this continuation. Keep any future shell changes aligned with `src/components/portal/{PortalShell,PortalSidebar,PortalHeader,portal-config}.tsx`.

### D. Phase 6 — Hardening (NEXT)
- **Granular RLS policies** per role (admin all; client = own company via `User.authId`; technician = assigned) — required before any client-direct supabase-js reads.
- **`SiteSetting` model** + admin UI to edit public phone numbers / which emails show on the marketing site.
- Reports/exports; **PPM** (planned preventive maintenance) schedules on equipment (fields hinted in `Equipment`); branded email templates.
- Verify forgot-password/reset/email-confirm end-to-end once SMTP + redirect URLs are live.
- **Dead-code cleanup:** remove `/api/admin/settings/theme` route + `src/lib/theme-defaults.ts`; drop legacy `User.specialty` (superseded by `skills`); remove leftover `src/lib/auth.config.ts` + `src/types/next-auth.d.ts`; uninstall unused `next-auth`, `@auth/prisma-adapter`, `@prisma/adapter-neon`, and `@neondatabase/serverless`.

Phase 6 RLS notes:
- Supabase CLI is not installed here (`supabase` command not recognized), so no migration file has been created/applied yet.
- No current `supabase.from('app_table')` reads were found in `src/`; browser Supabase usage is currently auth/realtime/storage only.
- Use a non-exposed helper schema such as `private` for auth helper functions, grant execute narrowly, and write policies with `TO authenticated` plus row ownership predicates.

### E. Brand finalisation (Phase 2 leftover — waiting on assets)
- Favicon/app-icon → **RG monogram**; header + signin **logo lockups**. Assets in `public/images/logos/` (owner said "more will be added" — expect horizontal, monogram, reversed).

---

## 6. Email strategy (decided)
Resend for ALL automated mail: Supabase Auth SMTP = Resend (auth emails) + app transactional via Resend API (`src/lib/email.ts`). cPanel/Namecheap = human mailboxes + inbound MX only (not transactional). One verified sending domain.

---

## 7. Key file map
- Tokens/fonts: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/fonts/`
- Auth: `src/lib/auth.ts`, `src/lib/supabase/admin.ts`, `src/utils/supabase/*`, `middleware.ts`, `src/app/signin/actions.ts`, `src/app/auth/*`
- Realtime/storage: `src/lib/realtime/events.ts`, `src/hooks/{useRealtimeChannel,usePresence}.ts`, `src/lib/supabase/storage.ts`
- Portal primitives + nav: `src/components/portal/{KpiCard,PageHeader,SectionCard,PortalShell,PortalSidebar,PortalHeader,ThemeToggle,TechLocationShare,portal-config}.tsx`
- FM APIs: `src/app/api/admin/{companies,facilities,equipment,tasks,skills,shifts,technicians}/**`
- FM validations: `src/lib/validations/fm.ts`
- FM admin pages: `src/app/(portal)/admin/{companies,companies/[id],equipment,tasks,skills,shifts}/page.tsx`
- Live admin panel: `src/components/admin/LiveTechnicians.tsx`
- Schema: `prisma/schema.prisma`; migration/seed scripts in `prisma/`

---

## 8. Review notes (for the later implementation review)
- Verify **RLS** is actually sufficient once client-direct reads land (currently server-only Prisma masks the absence of granular policies).
- `auth()` provisioning does a write-on-read for brand-new users — check the race guard + that it doesn't run for existing users (it returns early when `authId` is set).
- Realtime `publishEvent` currently broadcasts with the publishable/anon key — fine for internal ops, but review whether channels should be access-controlled.
- Confirm **Gotham licensing** for public web use (commercial font; Montserrat is the approved free fallback if needed).
- The **inline-auth vs requireRole** inconsistency (gotcha #5) — consider standardising once the test is updated.
- Spot-check contrast (navy/teal/coral on light + dark) and the `font-(family-name:--portal-display)` KpiCard number rendering.
