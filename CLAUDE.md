# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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
bunx prisma db push  # Push schema to the database
bunx prisma studio   # DB GUI
bunx tsx prisma/seed.ts  # Seed
```

**Gates before declaring work done:** `bunx tsc --noEmit` (0 errors) · `bun run lint` (0 errors; ~25 warnings are expected, mostly the generated `public/sw.js`) · `bun run test` · `bun run build`. **`tsc` is the source of truth, not the IDE.**

### lucide-react gotcha (will cost you a build)
`lucide-react@1.14.0` is pinned and its **type resolution rejects some icons that appear in the `.d.ts`** — importing them passes the editor but fails `tsc`/`build`. Known-bad here: `Scan`, `QrCode`, `Building2`, `Banknote`, `Pencil`, `CloudOff`, `RefreshCw`, `WifiOff`. Use working equivalents: `Grid`, `Building`, `Receipt`/`Wallet`, `Edit2`, `AlertCircle`, `RefreshCcw`. If a build fails on a missing lucide export, swap the icon — don't fight the types.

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
- `getPaginationParams(req)` → `{ page, limit, skip }` (limit default 20, capped 100)

### Data layer (repository pattern — partially adopted)
- `src/server/data/` repositories (direct Prisma); `src/server/services/` business logic. Many routes still call Prisma directly — new business logic should follow repo → service → route.
- Prisma client is a singleton in `src/lib/prisma.ts`. Generated client lives at `src/generated/prisma/` (do not edit) — import from `@/generated/prisma/client`. Schema: `prisma/schema.prisma`.

## Portal UI architecture

All portals share one shell, configured per role:
- `src/components/portal/portal-config.ts` defines `adminConfig`/`clientConfig`/`technicianConfig`/`staffConfig` (nav sections, dashboard path, accent). `getPortalConfig(type, staffDepartment)` resolves the active config. **Add nav destinations here**, not in the shell.
- `PortalShell` composes: desktop `PortalSidebar` (collapsible, `hidden lg:flex`), `MobileSheet` drawer, `PortalHeader` (sticky; breadcrumbs on desktop, portal name + auto **back button** on mobile, command palette `Ctrl/Cmd+K`, notifications), `MobileBottomNav` (thumb-zone nav, mobile only — its "More" is the single drawer trigger), and `EdgeSwipeBack` (left-edge swipe → `router.back()`).
- Build pages from the portal primitives: `KpiCard`, `PageHeader` (supports `backHref`), `SectionCard`, `Pagination` (+ `usePagination` hook for client-side paging of already-loaded lists).

### Responsive / mobile conventions (enforced)
- Touch targets ≥ 44px — handled globally via a `@media (pointer: coarse)` rule scoped to `.rg-portal` in `globals.css`; desktop stays compact. Don't hand-size every button.
- **Tables:** desktop `<Table>` wrapped in `hidden md:block` + a `md:hidden` card list rendering the same data (see `admin/companies`, `equipment`, `inquiries`, `inventory`, `users`). New list pages should follow this; for tables inside a ternary `else` branch, wrap the table + cards in a fragment.
- Breakpoints 375 / 768 / 1024 / 1440; transitions 150–300ms; SVG icons only (never emoji); `cursor-pointer` on interactive elements; visible focus states; contrast ≥ 4.5:1.
- Server-side pagination for heavy tables is planned in `docs/plans/PAGINATION_PLAN.md` (current implementation is client-side).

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
`docs/HANDOFF.md` is the living status/gates doc (read it first for current state and known-open items). Other useful docs: `docs/CHANGELOG.md`, `docs/KNOWN_ISSUES.md`, `docs/plans/`.

## Git
Branch off `main` before committing; only commit/push when asked.
