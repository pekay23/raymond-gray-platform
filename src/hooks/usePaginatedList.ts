"use client";

import { useCallback, useEffect, useState } from "react";

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

type QueryValue = string | number | undefined | null;

/**
 * Server-side pagination/search for portal list pages. Consumes endpoints that
 * return `{ data, total, page, limit }` (see vehicle-bookings GET). Debounces
 * query changes (so typing in a search box doesn't spam the API) and exposes
 * `refetch()` for use after create/delete mutations.
 *
 * The caller owns its filter state and passes it in `query`; whenever the
 * serialized query changes, the list refetches. Pair with <Pagination/>.
 */
export function usePaginatedList<T>(
  endpoint: string,
  query: Record<string, QueryValue>,
  opts: { debounceMs?: number } = {}
) {
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [meta, setMeta] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const limit = Number(query.limit ?? 20) || 20;
  const page = Number(query.page ?? 1) || 1;

  const qs = new URLSearchParams(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

  const debounceMs = opts.debounceMs ?? 250;

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`${endpoint}?${qs}`);
        if (!active) return;
        if (res.ok) {
          const json = await res.json();
          setData(Array.isArray(json.data) ? json.data : []);
          setTotal(typeof json.total === "number" ? json.total : 0);
          setMeta(json && typeof json === "object" ? json : {});
        }
      } catch {
        // network errors are non-fatal — keep the last good page
      } finally {
        if (active) setLoading(false);
      }
    }, debounceMs);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [endpoint, qs, debounceMs, refreshKey]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const refetch = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { data, total, totalPages, page, limit, loading, refetch, meta };
}
