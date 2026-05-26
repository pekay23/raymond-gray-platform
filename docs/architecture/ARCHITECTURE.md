# System Architecture

## Technical Stack
- **Framework**: Next.js 16 App Router
- **Language**: TypeScript strict mode
- **Database**: Supabase Postgres via Prisma 7 and `@prisma/adapter-pg`
- **Auth**: Supabase Auth, exposed through the local `auth()` helper with a NextAuth-shaped session
- **Realtime**: Supabase Broadcast and Presence
- **Storage**: Supabase Storage buckets for avatars, company logos, equipment documents, and job photos
- **Styling**: Tailwind CSS 4 + custom Raymond Gray tokens in `src/app/globals.css`
- **Runtime**: Bun
- **Hosting**: Vercel

Neon remains only as a backup/archive connection through `NEON_DATABASE_URL`.

## Route Architecture
```text
app/(marketing)/           -> Public marketing website
  page.tsx                 -> Homepage
  about/                   -> About
  contact/                 -> Contact
  privacy/                 -> Privacy policy
  terms/                   -> Terms
  services/                -> Services index + sub-pages
    ifm/                   -> Integrated Facility Management
    engineering/           -> Technical / Engineering
    workplace/             -> Workplace Support
    hospitality/           -> Hospitality & Housekeeping
    vehicle-repairs/       -> EV & Automotive
    construction/          -> Specialist & Bespoke
    build-my-home/         -> Residential build-my-home offer
    residential/           -> Residential services
    specialist/            -> Specialist services
  discovery/               -> Pre-mobilisation form
  faqs/                    -> FAQ page
  portfolio/               -> Portfolio page
  updates/                 -> Updates page

app/(portal)/              -> Authenticated portals
  admin/                   -> Admin portal
    dashboard/             -> Overview
    companies/             -> Company list + profile detail
    equipment/             -> Asset register
    tasks/                 -> Work orders board
    skills/                -> Skill categories
    shifts/                -> Shift rota
    technician-monitor/    -> Live technician tracking
    users/                 -> User management
    settings/              -> Portal settings
  client/                  -> Client portal
    dashboard/             -> Overview
    facilities/            -> Facilities and service activity
    requests/              -> Request list + detail
    profile/               -> Client profile
  technician/              -> Technician portal
    dashboard/             -> Jobs overview, assigned tasks, location sharing
    jobs/                  -> Inquiry jobs and FM tasks
    vehicle-jobs/          -> Vehicle jobs list + detail
    hse/                   -> HSE resources
    discovery/             -> Job history
    profile/               -> Technician profile

app/api/                   -> Route handlers for forms, admin APIs, auth, realtime-driven updates
```

## Key Design Decisions

### 1. Supabase-First Platform
The app now uses Supabase for Postgres, Auth, Realtime, and Storage. Server-side application reads and writes still go through Prisma. Browser Supabase usage is currently limited to auth, realtime, and storage; do not add direct `supabase.from(...)` table reads until granular RLS policies exist.

### 2. Compatibility Auth Helper
`src/lib/auth.ts` wraps Supabase Auth and returns a NextAuth-shaped session so existing `auth()` consumers did not need a broad rewrite. The app profile `User.authId` links to `auth.users.id`, and role/status are mirrored into Supabase Auth `app_metadata` for middleware gating.

### 3. Portal Shell and IA
Portal layout is centralized in `src/components/portal/{PortalShell,PortalSidebar,PortalHeader,portal-config}.tsx`. Admin navigation is organized into Overview, Work, Companies-Facilities, People & Techs, Fleet, Reports, and Settings. Client and technician navigation are intentionally slimmer.

### 4. Marketing Site as Editorial Experience
The marketing site uses full-width editorial sections, high-quality WebP images, and scroll-driven TopNav labels sourced from `data-screen-label`.

### 5. SectionShell Pattern
Marketing sections use `<SectionShell>` for consistent padding, background, and width. It passes through HTML attributes, including `data-screen-label`, for TopNav integration.

### 6. CSS Variable Scoping
Public marketing variables are scoped to `.rg-public`. TopNav sits outside that scope and intentionally uses inline styles for layout-critical values.

### 7. Brand Tokens
The live brand system uses self-hosted Gotham fonts and the Raymond Gray palette in `src/app/globals.css`: teal `#025575`, coral `#C95B55`, navy `#1B314C`, slate `#5F7081`, and silver `#D1D4D8`. There are only two app themes: light and dark.

## Component Architecture

### Public Components (`src/components/public/`)
| Component | Purpose |
|-----------|---------|
| `TopNav` | Scroll-driven navigation header with section tracking |
| `OverlayMenu` | Public mobile/overlay navigation |
| `SectionShell` | Consistent marketing section wrapper |
| `DisplayHeading` | Display-sized headings |
| `MotionTabs` | Animated pill-style navigation tabs |
| `Reveal` | Intersection Observer-based reveal animation wrapper |

### Portal Components (`src/components/portal/`)
| Component | Purpose |
|-----------|---------|
| `PortalShell` | Shared portal frame |
| `PortalSidebar` | Role-aware sidebar navigation |
| `PortalHeader` | Header, search, notifications, command palette |
| `KpiCard` | Reusable portal KPI card |
| `PageHeader` | Standard portal page heading |
| `SectionCard` | Standard portal content wrapper |
| `ThemeToggle` | Light/dark theme toggle |
| `TechLocationShare` | Technician presence publisher |
| `TechnicianTaskActions` | Technician FM task status controls |
| `PasskeySecurityCard` | WebAuthn passkey registration and management |
| `TotpSecurityCard` | TOTP 2FA setup with QR code, code verification, and enable/disable |

## Database
- **ORM**: Prisma 7 with PostgreSQL
- **Adapter**: `@prisma/adapter-pg`
- **Schema**: `prisma/schema.prisma`
- **Client**: Generated by `bunx prisma generate`
- **Push**: `bunx prisma db push`

Prisma 7 does not regenerate the client after `db push`; run `bunx prisma generate` after every schema change.

## Security Notes
- Middleware gates portal routes with the Supabase session plus `app_metadata.role` and `app_metadata.status === "APPROVED"`.
- **Two-factor authentication (TOTP)** is available across all portals. Users enable 2FA in Settings via QR code scan. `User.twoFactorSecret` + `User.twoFactorEnabled` in Prisma schema. API routes under `/api/auth/totp/` (setup, verify, disable, login-challenge, login-verify). Sign-in flow: password → TOTP code prompt if 2FA is enabled. TOTP utility in `src/lib/totp.ts` (HMAC-SHA1, base32 decode).
- **Passkeys (WebAuthn)** provide passwordless/biometric authentication via `PasskeySecurityCard` and `/api/auth/passkey/*` routes.
- RLS is enabled as a baseline, but granular policies are Phase 6 work.
- Do not authorize from Supabase `user_metadata`; use app profile data or `app_metadata`.
- New app tables must be added to `prisma/enable-rls.ts`.
