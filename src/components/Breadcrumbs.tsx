"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

const PORTAL_SLUGS = new Set(["admin", "client", "technician"]);

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  // Skip if only 1 segment or fewer
  if (segments.length <= 1) return null;

  // Skip the portal slug (e.g., "admin") since it's visible in the sidebar
  const filteredSegments = segments.filter((s) => !PORTAL_SLUGS.has(s));

  if (filteredSegments.length === 0) return null;

  const crumbs = filteredSegments.map((segment, index) => {
    // Rebuild href using original segments up to the matching point
    const originalIndex = segments.indexOf(segment);
    const href = "/" + segments.slice(0, originalIndex + 1).join("/");
    const label = segment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const isLast = index === filteredSegments.length - 1;

    return { href, label, isLast };
  });

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 text-sm text-[--color-content-muted]">
        {crumbs.map((crumb, i) => (
          <li key={crumb.href} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="w-3 h-3 text-zinc-300" />}
            {crumb.isLast ? (
              <span className="font-medium text-[--color-content-text]" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="hover:text-[--color-content-text] transition-colors">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
