import { Skeleton } from "@/components/ui/skeleton";

export default function TechnicianLoading() {
  return (
    <div className="space-y-10 animate-in fade-in duration-300 max-w-5xl mx-auto pb-20">
      {/* Header skeleton */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-3">
          <Skeleton className="h-5 w-24 rounded-lg" />
          <Skeleton className="h-8 w-40 rounded-xl" />
          <Skeleton className="h-4 w-72 rounded-lg" />
        </div>
        <Skeleton className="h-10 w-36 rounded-2xl" />
      </div>

      {/* Stats grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

      {/* Jobs board skeleton */}
      <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 overflow-hidden">
        <div className="p-10 border-b border-border/30 flex justify-between items-center bg-muted/5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-28 rounded-md" />
              <Skeleton className="h-3 w-36 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-8 w-20 rounded-xl" />
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-10 border-b border-border/30 flex flex-col lg:flex-row gap-10 justify-between items-start lg:items-center">
            <div className="flex-1 space-y-4">
              <div className="flex gap-3">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-40 rounded-full" />
              </div>
              <Skeleton className="h-7 w-56 rounded-md" />
              <Skeleton className="h-4 w-96 rounded-md" />
            </div>
            <Skeleton className="h-16 w-48 rounded-4xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
