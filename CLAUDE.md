# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Prisma generate + Next.js production build (4GB heap)
npm run lint         # ESLint
npm run test         # Vitest (run all tests once)
npx vitest run tests/api/auth-guards.test.ts  # Run a single test file
npx prisma generate  # Regenerate Prisma client after schema changes
npx prisma db push   # Push schema changes to database
npx prisma studio    # Open database GUI
npx tsx prisma/seed.ts  # Seed the database
```

## Architecture

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Prisma 7 + PostgreSQL (Neon serverless) + NextAuth v5 beta

**Route groups:**
- `src/app/(marketing)/` — Public pages (homepage, services, discovery)
- `src/app/(portal)/` — Authenticated dashboards (admin, technician, client)
- `src/app/api/` — API routes (33+ endpoints across admin, technician, public)

**Auth & roles:** NextAuth with JWT strategy, credentials provider (email/password). Three roles: `ADMIN`, `TECHNICIAN`, `CLIENT`. Middleware at `middleware.ts` enforces role-based route access. Email verification required before sign-in. Rate limiting on login (5 attempts / 15 min).

**Data layer (repository pattern):**
- `src/server/data/` — Repository classes (direct Prisma queries)
- `src/server/services/` — Business logic layer consuming repositories
- API routes consume services, return `{ success, data/error }` shape

**Prisma:**
- Schema at `prisma/schema.prisma`
- Generated client output at `src/generated/prisma/` (do not edit)
- Key models: `User`, `Inquiry`, `VehicleBooking`, `DiscoveryReport`, `Notification`, `InventoryItem`, `NewsUpdate`

**UI:**
- shadcn/ui components in `src/components/ui/`
- Radix UI primitives, Lucide React icons (use SVG icons, never emoji)
- Framer Motion for animations, Vanta.js for 3D backgrounds
- next-themes for dark mode
- Path alias: `@/*` maps to `src/*`

## Key Patterns

- Imports from Prisma client use `@/generated/prisma/client`
- Forms use React Hook Form + Zod schemas from `src/lib/validations/`
- Email via Resend (`src/lib/email.ts`, `src/lib/resend.ts`)
- Maps use Leaflet/react-leaflet with CartoDB tiles and Photon geocoding
- Multi-domain config in `src/lib/domain-config.ts`
- Theme singleton stored in DB (`ThemeConfig` model)

## UI/UX Conventions

- Minimum contrast 4.5:1 (WCAG)
- Touch targets 44x44px minimum
- Transitions 150-300ms
- Mobile-first responsive breakpoints: 375px, 768px, 1024px, 1440px
- SVG icons only (Lucide React), never emoji as icons
- `cursor-pointer` on all interactive elements
- Focus states visible for keyboard navigation
