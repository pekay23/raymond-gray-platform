# Development Guidelines

This document outlines the rules for maintaining and expanding the Raymond Gray Platform.

## Architecture & Scoping

The platform has two UI environments.

### 1. Marketing Site (`.rg-public`)
- **Scope**: Public landing pages, service pages, about, contact, legal pages, and discovery.
- **Location**: `src/app/(marketing)`.
- **Rule**: Use `SectionShell`, `DisplayHeading`, `Reveal`, `TopNav`, and existing public components.
- **Brand**: Follow the Gotham-based Raymond Gray tokens in `src/app/globals.css`.

### 2. Portals (`.rg-portal`)
- **Scope**: Admin, Client, and Technician dashboards.
- **Location**: `src/app/(portal)`.
- **Rule**: Use `PortalShell`, `PageHeader`, `SectionCard`, and `KpiCard`.
- **Navigation**: Update `src/components/portal/portal-config.ts` instead of hardcoding nav in pages.

Do not apply `.rg-public` utility assumptions inside portal components.

## Data & Auth

- Supabase Auth is the session source.
- Use `auth()` from `src/lib/auth.ts` for app session checks.
- Route handlers should use `requireAuth()`, `requireRole()`, and `apiError()` from `src/lib/api-helpers.ts` unless a tested route deliberately uses the inline `auth()` pattern.
- Server-side app data access uses Prisma.
- Browser Supabase usage is currently auth, realtime, and storage only.
- Do not add client-direct `supabase.from(...)` table reads until granular RLS policies exist.

## Performance Best Practices

### Concurrent Data Fetching
Avoid waterfalls when independent queries can run together.

```typescript
const [user, tasks] = await Promise.all([
  db.user.findUnique({ where: { id } }),
  db.task.findMany({ where: { assigneeId: id } }),
]);
```

### Granular Field Selection
Use `select` for lists and analytics.

```typescript
const users = await db.user.findMany({
  select: { id: true, name: true, role: true, status: true },
});
```

### Client Component Optimization
- Keep `"use client"` components small and near the leaves.
- Use dynamic imports for heavy browser-only widgets such as maps, editors, and charts.

## UI & Motion Standards

- Use `DisplayHeading` for marketing display titles.
- Keep LCP-critical images outside `Reveal`.
- Portal animation should be quiet and functional.
- Use lucide icons that are already available in this project version; some expected lucide exports are missing.
- Use 400, 500, or 700 font weights for Gotham; avoid assuming 600 exists.

## Tooling & Commands

```bash
bun run dev
bunx tsc --noEmit
bun run test
bun run lint
bun run build
```

For schema changes:

```bash
bunx prisma generate
bunx prisma db push
bunx prisma generate
```

Prisma 7 does not regenerate the client after `db push`.

## Documentation First

If you add a core feature or change a configuration pattern:
1. Update the relevant source Markdown under `docs/`.
2. Rebuild generated docs with `bun run docs:html`.
3. Update `docs/HANDOFF.md` when the change affects continuation context.
