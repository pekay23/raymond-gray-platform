# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

This project uses **bun** (not npm). Both `bun.lock` and `package-lock.json` exist — prefer bun.
*Note: Do NOT use `bun --bun next dev` or `bunx --bun` for Next.js scripts as it breaks HMR and Turbopack. Always use the standard `next dev` script and run it via `bun run dev`.*

```bash
bun run dev          # Start development server with Turbopack & 3GB RAM limit
bun run build        # Prisma generate + Next.js production build (4GB heap via cross-env)
bun run lint         # ESLint
bun run test         # Vitest (run all tests once)
bunx vitest run tests/api/auth-guards.test.ts  # Run a single test file
bunx prisma generate # Regenerate Prisma client after schema changes
bunx prisma db push  # Push schema changes to database
bunx prisma studio   # Open database GUI
bunx tsx prisma/seed.ts  # Seed the database
```

## Architecture

**Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + Prisma 7 + PostgreSQL (Neon serverless) + NextAuth v5 beta

**Route groups:**

- `src/app/(marketing)/` — Public pages (homepage, services, discovery, portfolio, updates)
- `src/app/(portal)/` — Authenticated dashboards (admin, technician, client)
- `src/app/api/` — API routes (33+ endpoints across admin, technician, public, auth)

**Auth & roles:** NextAuth with JWT strategy, credentials provider (email/password). Three roles: `ADMIN`, `TECHNICIAN`, `CLIENT`. `middleware.ts` enforces role-based route access; `src/lib/auth.ts` (full config) and `src/lib/auth.config.ts` (edge-safe subset) split the NextAuth setup. Email verification required before sign-in. Rate limiting on login (5 attempts / 15 min, see `src/lib/rate-limit.ts`).

**API route conventions** (`src/lib/api-helpers.ts`):

- `apiSuccess(data, status?)` → `{ success: true, data }`
- `apiError(message, status, error?)` → `{ error, details? }` (details only outside production; note: **no** `success: false` flag)
- `requireRole(role)` / `requireAuth()` → returns `{ session }` or `{ error: NextResponse }`; routes do `const r = await requireRole("ADMIN"); if ("error" in r) return r.error;`
- `getPaginationParams(req)` → `{ page, limit, skip }` (limit capped at 100)

**Data layer (repository pattern — partially adopted):**

- `src/server/data/` — Repository classes (direct Prisma queries): user, inquiry, discovery, vehicle-booking
- `src/server/services/` — Business logic consuming repositories (currently only `inquiry.service.ts`)
- Many API routes still call Prisma directly; new business logic should follow the repo → service → route flow

**Prisma:**

- Schema at `prisma/schema.prisma`
- Generated client output at `src/generated/prisma/` (do not edit); import from `@/generated/prisma/client`
- Singleton client in `src/lib/prisma.ts`
- Key models: `User`, `Inquiry`, `VehicleBooking`, `DiscoveryReport`, `Notification`, `InventoryItem`, `NewsUpdate`, `ThemeConfig`

**UI:**

- shadcn/ui components in `src/components/ui/`, configured via `components.json`
- Radix UI primitives, Lucide React icons (SVG icons only, never emoji)
- Framer Motion for animations, Vanta.js + Three.js for 3D backgrounds
- next-themes for dark mode; theme singleton stored in DB (`ThemeConfig`), defaults in `src/lib/theme-defaults.ts`
- Path alias: `@/*` maps to `src/*`

## Marketing section kit

The public site is built from a reusable, data-driven section library in `src/components/marketing/sections/` (`PageHero`, `SectionIntro`, `SplitFeature`, `FeatureGrid`, `PillarRows`, `ProcessTimeline`, `ImageBand`, `CalloutSlab`, `StatStrip`, plus `_shared.tsx` for the `Cta`/`CtaButton`/`CtaRow` primitives). Compose service/marketing pages from these rather than hand-rolling layouts.

- Brand styling uses `rg-*` utility classes defined in `src/app/globals.css` (e.g. `rg-btn`, `rg-btn-filled`, `rg-btn-outline`, `rg-btn-accent`, `rg-btn-light`). CTA `variant` props map to these classes.
- Self-hosted fonts live in `src/app/fonts/` and `fonts/`.
- Retired/legacy service pages are parked under `src/app/(marketing)/services/secret-vault/` (audit, emergency, scheduled, servicing, vehicle-repairs, old-services) — they are not linked from live nav. Don't restore them into the main services routes without confirmation.

## Key Patterns

- Forms use React Hook Form + Zod schemas from `src/lib/validations/` (auth, discovery, inquiries, theme, users, vehicle-bookings)
- Email via Resend (`src/lib/email.ts`, `src/lib/resend.ts`)
- Maps use Leaflet/react-leaflet with CartoDB tiles and Photon geocoding
- Multi-domain config in `src/lib/domain-config.ts`
- Google Sheets sync in `src/lib/google-sheets.ts`; job IDs generated via `src/lib/job-id.ts`
- Environment validation in `src/lib/env.ts`

## UI/UX Conventions

- Minimum contrast 4.5:1 (WCAG)
- Touch targets 44x44px minimum
- Transitions 150-300ms
- Mobile-first responsive breakpoints: 375px, 768px, 1024px, 1440px
- SVG icons only (Lucide React), never emoji as icons
- `cursor-pointer` on all interactive elements
- Focus states visible for keyboard navigation

## Files to read

- C:\Projects\raymond-gray-platform\docs