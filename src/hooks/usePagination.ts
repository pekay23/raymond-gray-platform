import { useMemo, useState } from "react";

/**
 * Client-side pagination over an already-loaded (and usually already-filtered)
 * array. Caps how many rows render at once — the main win for low-end mobile —
 * without changing the API. For large datasets, move to server-side pagination
 * per docs/plans/PAGINATION_PLAN.md.
 */
export function usePagination<T>(items: T[], pageSize = 12) {
  const [rawPage, setRawPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  // Clamp during render (not in an effect) so a shrinking list — e.g. after a
  // filter/search — never leaves us past the last page.
  const page = Math.min(rawPage, totalPages);
  const setPage = (p: number) => setRawPage(Math.max(1, Math.min(p, totalPages)));

  const paged = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  );

  return { page, setPage, totalPages, paged, total: items.length, pageSize };
}
