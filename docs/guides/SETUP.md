# Setup Guide

## Prerequisites
- Node.js >= 20.9.0 (the installed Next.js requirement)
- Bun 1.4.3 (the version declared in `package.json`)
- Supabase project with Postgres, Auth, Realtime, and Storage enabled
- Supabase CLI, optional for Phase 6 migrations and RLS work

## Installation
```bash
git clone <repo-url>
cd raymond-gray-platform
bun install
```

This project is standardized on Bun. Do not add or regenerate `package-lock.json`.

## Environment Configuration
```bash
cp .env.example .env
# Edit .env with your Supabase, auth, and email values.
```

Create `.env.local` for public Supabase browser values if they are not already present:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="<publishable-key>"
```

Scripts that need public Supabase values may need both `.env` and `.env.local`.

### Required Environment Variables
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Supabase Postgres session pooler URL, including `sslmode=require` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL used by browser and server Supabase clients |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key used by browser and server Supabase clients |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key for admin Auth operations |

### Recommended Environment Variables
| Variable | Description |
|----------|-------------|
| `AUTH_URL` | Canonical app URL used by auth flows, for example `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Legacy-compatible session secret still checked by env validation |
| `RESEND_API_KEY` | Resend API key for app transactional email |
| `EMAIL_FROM` | Default sender address, for example `Raymond Gray <no-reply@raymond-gray.org>` |
| `NEON_DATABASE_URL` | Optional backup Neon database URL, retained only as a fallback/archive reference |
| `REDIS_URL` | Optional Redis URL for production rate limiting |

Never expose `SUPABASE_SERVICE_ROLE_KEY` through a `NEXT_PUBLIC_` variable.

## Supabase Setup
1. In Supabase Auth, configure SMTP through Resend and verify the sending domain.
2. Add `/auth/callback` to the Supabase redirect allowlist for local and production URLs.
3. Enable the Google provider if OAuth sign-in is needed.
4. Create these Storage buckets in the Supabase dashboard: `avatars`, `company-logos`, `equipment-docs`, and `job-photos`.
5. Keep RLS enabled for app tables. Before adding any client-direct `supabase.from(...)` reads, add role-appropriate policies.

Supabase projects may not expose newly created tables to the Data and GraphQL APIs automatically. If a table should be reachable through browser Supabase clients, confirm the Data API settings, grants, and RLS policies together.

## Database Setup
```bash
bunx prisma generate
bunx prisma db push
bun prisma/seed.ts
```

Prisma 7 does not auto-generate the client after `db push`, so rerun `bunx prisma generate` after every schema change.

One-off migration and seed scripts are kept in `prisma/`:
- `bun prisma/migrate-to-supabase.ts` copies legacy data into Supabase.
- `bun prisma/import-auth-users.ts` imports existing app users into Supabase Auth.
- `bun prisma/enable-rls.ts` enables RLS on app tables.
- `bun prisma/seed-fm.ts` seeds facilities-management sample data.
- `bun prisma/seed.ts` seeds base users and news.

Review the seed scripts before running them. Use unique credentials for development accounts and never reuse seeded credentials in a shared environment.

## Development
```bash
bun run dev        # http://localhost:3000
bunx tsc --noEmit  # type-check app and tests
bun run test       # Vitest
bun run lint       # ESLint
bun run build      # Prisma generate + production build
```

If you change the Prisma schema:

```bash
bunx prisma generate
bunx prisma db push
```

## Production
```bash
bun run build
bun start
```

Before production release, verify Supabase SMTP, redirect URLs, Storage bucket policies, and password reset/email confirmation flows end to end.
