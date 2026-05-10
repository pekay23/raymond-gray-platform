import { Skeleton } from "@/components/ui/skeleton";

/**
 * Reusable portal page loading skeleton.
 * Shows a header skeleton + stat cards + content area.
 */
export function PortalLoadingSkeleton({
  statCards = 3,
  contentRows = 5,
}: {
  statCards?: number;
  contentRows?: number;
}) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-56 rounded-lg" />
        <Skeleton className="h-4 w-80 rounded-md" />
      </div>

      {/* Stat cards */}
      {statCards > 0 && (
        <div className={`grid grid-cols-2 lg:grid-cols-${Math.min(statCards, 4)} gap-4`}>
          {Array.from({ length: statCards }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {/* Content area */}
      <Skeleton className="h-10 w-full rounded-xl" />
      <div className="space-y-2">
        {Array.from({ length: contentRows }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
