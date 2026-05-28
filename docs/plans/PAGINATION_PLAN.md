# Pagination Plan — heavy portal tables

_Status: **implemented (hybrid)** 2026-05-28._

## Outcome (hybrid)
Server-side pagination/search was applied to the **high-volume / unbounded** tables; small bounded reference tables stay **client-side** (snappier, no page-change flicker).

- **Server-side:** `users`, `inquiries` (unified ledger), `equipment`, plus `vehicle-bookings` and `discovery` which already were. Endpoints return `{ data, total, page, limit, ... }`; the shared `usePaginatedList` hook (`src/hooks/usePaginatedList.ts`) drives them (debounced search, `refetch()` after mutations, exposes response `meta` for KPI counts). List endpoints paginate **only when `?page` is sent** so other consumers (dropdowns, ID-card generator, company profile) keep getting the full array.
- **Client-side (intentional):** `companies`, `inventory`, `updates` — bounded datasets where instant client filtering is the better UX.
- The `users` sort is server-side; the computed "department" column is approximated by `orderBy: [{ staffDepartment }, { specialty }]`.

---

_Original design below._

## Problem
Several admin list pages fetch **all** rows in one request and filter/sort/search **in memory** on the client. At small data volumes this is fine, but it means: a growing payload, a slow first paint, and render jank on low-end mobile devices (the Mobile Design System skill flags un-virtualized long lists). Affected pages:

| Page | Source | Current loading |
|---|---|---|
| `admin/users` | `/api/admin/users` | all rows, client filter/sort |
| `admin/equipment` | `/api/admin/equipment` | all rows, client filter |
| `admin/inquiries` | `/api/admin/inquiries` (+vehicle) | all rows, client filter |
| `admin/vehicle-bookings` | `/api/vehicle-bookings` | all rows, client filter |
| `admin/companies` | `/api/admin/companies` | all rows, client filter |
| `admin/inventory` | `/api/admin/inventory` | all rows, client filter |
| `admin/updates` | `/api/admin/updates` | all rows |
| `admin/discovery` | `/api/admin/discovery` | all rows |

## Building blocks that already exist
- `getPaginationParams(req)` in `src/lib/api-helpers.ts` → `{ page, limit, skip }` (limit default 20, capped 100). **Reads `?page=` / `?limit=` already.**
- `apiSuccess(data)` envelope.

## Target shape
**Server-side pagination + server-side search/filter** (so page counts stay correct when filtering).

1. **API routes** — for each list route:
   - Parse `getPaginationParams(req)` plus `q`, status/type filters from `searchParams`.
   - Build the Prisma `where` from those filters (move the current client-side filter logic server-side).
   - Run two queries in a transaction: `prisma.x.findMany({ where, orderBy, skip, take: limit })` and `prisma.x.count({ where })`.
   - Return `{ data, total, page, limit }` (extend `apiSuccess` payload).

2. **Reusable client pieces** (new):
   - `src/hooks/usePaginatedList.ts` — holds `page`, `limit`, `q`, `filters`; debounces `q`; syncs to the URL (`useSearchParams`/`router.replace`) so back-button + sharable links work; refetches on change.
   - `src/components/portal/Pagination.tsx` — compact controls: `‹ Prev  ·  Page X of N  ·  Next ›` (≥44px targets). Desktop may show numbered pages; **mobile uses Prev/Next only**.

3. **Mobile UX** — for the `md:hidden` card lists, prefer a **"Load more"** button (or infinite scroll via `IntersectionObserver`) appending pages, which is friendlier than numbered pages on a phone. Desktop tables keep numbered pagination.

4. **Keep it consistent** — the `hidden md:block` table and `md:hidden` cards both read from the same paged `data`; only the control style differs by breakpoint.

## Phasing
1. **Phase 1 (highest volume):** `users`, `equipment`, `inquiries`, `vehicle-bookings` — wire server pagination + search + the shared hook/component.
2. **Phase 2:** `companies`, `inventory`, `updates`, `discovery`.
3. **Phase 3 (optional):** virtualize very long desktop tables with `@tanstack/react-virtual` if any single page still renders 100+ rows.

## Acceptance
- First request returns ≤ `limit` rows; payload size flat as data grows.
- Search/filter run server-side; total/page counts correct under filtering.
- URL reflects page/filter state; back-button works.
- Mobile card lists use Load-more; controls meet 44px touch targets.
- `bunx tsc --noEmit` + `bun run build` green.

## Notes
- RLS already scopes rows per role, so server pagination doesn't change the security model.
- Add DB indexes matching the new `orderBy`/`where` (e.g. status + createdAt) as routes are converted.
