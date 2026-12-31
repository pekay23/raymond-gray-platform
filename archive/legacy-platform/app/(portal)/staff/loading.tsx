import { Skeleton } from "@/components/ui/skeleton";

export default function StaffLoading() {
  return (
    <div className="space-y-10 animate-in fade-in duration-300 pb-20">
      {/* Header skeleton */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-8">
        <div className="space-y-3">
          <Skeleton className="h-5 w-24 rounded-lg" />
          <Skeleton className="h-10 w-56 rounded-xl" />
          <Skeleton className="h-4 w-80 rounded-lg" />
        </div>
        <Skeleton className="h-16 w-48 rounded-4xl" />
      </div>

      {/* Content skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-card p-8 rounded-4xl shadow-xl border border-border/50 flex items-center gap-8">
            <Skeleton className="h-16 w-16 rounded-2xl shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-10 w-16 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
