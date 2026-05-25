# Findings: Raymond Gray Platform Remodel

## Project Overview
Modernization of the Raymond Gray platform by integrating design handoff assets into the Next.js/Tailwind v4 system while preserving the PortalShell functional integrity.

## Current State
- **Infrastructure**: Successfully standardized package management on `bun`.
- **Database**: Supabase Postgres via Prisma 7 and `@prisma/adapter-pg`; Neon is retained only as a backup/archive URL.
- **Auth**: Supabase Auth has replaced NextAuth as the session source. The local `auth()` helper preserves the old session shape for app code.
- **Frontend**: Tailwind v4 + portal primitives + shadcn/radix components where already used.
- **Assets**: Optimized WebP assets live in `/public/images/`; logo lockups are being collected under `/public/images/logos/`.
- **Portals**: Admin, Client, and Technician portals share `PortalShell`, with Phase 5 IA/navigation completed.

## Architecture
- **Marketing/Public**: Modernized editorial site using the Raymond Gray brand palette, self-hosted Gotham, and scroll-aware TopNav labels.
- **Portal Shell**: Shared shell, sidebar, header, command palette, notifications, and role-aware navigation are now the operating baseline.
- **Design Tokens**: `src/app/globals.css` is the source of truth for live tokens. Historical handoff token files are reference material only.

## Identified Technical Debt/Risks
- **RLS**: Granular Supabase RLS policies are still Phase 6 work and must be completed before browser table reads are added.
- **Storage**: Company logos, equipment docs/photos, job photos, and avatars need upload UI wiring and bucket policies.
- **Dead code**: Legacy theme preset routes, NextAuth leftovers, Neon adapter packages, and `User.specialty` should be removed during Phase 6 cleanup.
- **Brand assets**: Favicon/app icons and header/sign-in logo lockups should switch to final RG monogram assets once supplied.
