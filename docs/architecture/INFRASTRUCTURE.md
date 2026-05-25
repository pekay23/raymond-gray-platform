# Infrastructure & Deployment

## Runtime & Package Manager
- **Bun** is the standard package manager and runtime command wrapper.
- Use `bun install`, `bun run dev`, `bun run test`, `bun run lint`, and `bun run build`.
- Do not reintroduce `package-lock.json`; dependency state is managed by `bun.lock`.

## Database & Prisma
- **Database**: Supabase Postgres.
- **Backup connection**: Neon is retained only in `NEON_DATABASE_URL`.
- **ORM**: Prisma 7.
- **Adapter**: `@prisma/adapter-pg`.
- **Primary connection**: `DATABASE_URL` should use the Supabase session pooler and include `sslmode=require`.

Key files:
- `prisma/schema.prisma`: application schema.
- `src/lib/prisma.ts`: Prisma singleton using the Postgres adapter. It strips `sslmode` and sets SSL options for the Supabase pooler.
- `prisma/enable-rls.ts`: enables RLS for app tables. Add new tables here.
- `prisma/migrate-to-supabase.ts`: historical Neon to Supabase copy script.
- `prisma/import-auth-users.ts`: historical app-user to Supabase Auth import script.
- `prisma/seed.ts` and `prisma/seed-fm.ts`: seed scripts.

Prisma 7 does not generate the client after `db push`. Always run:

```bash
bunx prisma generate
bunx prisma db push
```

## Authentication
- Supabase Auth is the source of truth for sessions.
- `src/lib/auth.ts` returns a NextAuth-shaped session for existing app code.
- `User.authId` links application users to `auth.users.id`.
- Role and status are mirrored into Supabase Auth `app_metadata` for middleware.
- `src/lib/supabase/admin.ts` creates the server-only service-role client.

Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code or a `NEXT_PUBLIC_` environment variable.

## Realtime & Storage
- Realtime broadcast helpers live in `src/lib/realtime/events.ts`.
- Browser hooks live in `src/hooks/useRealtimeChannel.ts` and `src/hooks/usePresence.ts`.
- Storage uploads use `src/lib/supabase/storage.ts`.
- Required buckets: `avatars`, `company-logos`, `equipment-docs`, and `job-photos`.

Storage replacement/upsert policies need `INSERT`, `SELECT`, and `UPDATE`.

## Row Level Security
RLS is enabled as a baseline, but granular role/company/assignment policies are Phase 6 work. Prisma server-side access currently masks missing browser-table policies because it connects with a database role that bypasses RLS.

Before adding client-direct `supabase.from(...)` reads:
- Add policies with `TO authenticated` and ownership predicates.
- Prefer `(select auth.uid())` inside policies.
- Do not authorize from user-editable metadata.
- Confirm whether the table is exposed to Supabase Data/GraphQL APIs and whether grants are needed.

## Deployment Strategy
- **Platform**: Vercel.
- **Build**: `bun run build`.
- **Start**: `bun start`.

Required production configuration:
- `DATABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_URL`
- `NEXTAUTH_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`

Supabase dashboard owner tasks:
- Configure Auth SMTP through Resend.
- Add `/auth/callback` to redirect allowlists.
- Enable Google provider if OAuth is required.
- Create storage buckets and policies.
