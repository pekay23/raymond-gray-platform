import { Skeleton } from "@/components/ui/skeleton";

export default function ClientLoading() {
  return (
    <div className="space-y-10 animate-in fade-in duration-300 max-w-5xl mx-auto pb-20">
      {/* Header skeleton */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-8">
        <div className="space-y-3">
          <Skeleton className="h-5 w-24 rounded-lg" />
          <Skeleton className="h-10 w-56 rounded-xl" />
          <Skeleton className="h-4 w-80 rounded-lg" />
        </div>
        <Skeleton className="h-16 w-48 rounded-4xl" />
      </div>

      {/* Stats grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-card p-8 rounded-4xl shadow-xl border border-border/50 flex items-center gap-8">
            <Skeleton className="h-16 w-16 rounded-2xl shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-10 w-16 rounded-md" />
            </div>
          </div>
        ))}
      </div>

      {/* Table skeleton */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex justify-between">
          <Skeleton className="h-5 w-32 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-md" />
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-border/30">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-6 w-20 rounded-lg" />
            <Skeleton className="h-4 w-64 rounded-md flex-1" />
            <Skeleton className="h-4 w-4 rounded-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}
