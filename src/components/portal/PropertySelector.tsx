"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building } from "lucide-react";

const PROPERTY_COOKIE = "rg_property";
const ALL = "all";

interface FacilityOpt {
  id: string;
  name: string;
  company?: { name: string } | null;
}

function setCookie(value: string) {
  // 180-day persistence; path=/ so every estate-ops page reads it
  document.cookie = `${PROPERTY_COOKIE}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 180}`;
}

function readCookie(): string {
  const m = document.cookie.match(new RegExp(`(?:^|; )${PROPERTY_COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : ALL;
}

/**
 * Property (facility) scope selector for admin/staff estate-ops views.
 * Persists the choice in a cookie and refreshes server components so their
 * queries re-run scoped to the selected property (or all).
 */
export function PropertySelector() {
  const router = useRouter();
  const [facilities, setFacilities] = useState<FacilityOpt[]>([]);
  const [value, setValue] = useState<string>(ALL);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(readCookie());
    fetch("/api/admin/facilities")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setFacilities(Array.isArray(d) ? d : d.data ?? []))
      .catch(() => setFacilities([]));
  }, []);

  const onChange = (next: string) => {
    setValue(next);
    setCookie(next);
    router.refresh();
  };

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2 shadow-sm">
      <Building className="h-4 w-4 text-muted-foreground shrink-0" />
      <select
        aria-label="Select property"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-sm font-semibold text-foreground outline-none cursor-pointer max-w-[200px]"
      >
        <option value={ALL}>All properties</option>
        {facilities.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}{f.company?.name ? ` · ${f.company.name}` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
