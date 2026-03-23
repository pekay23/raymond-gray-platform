import { Skeleton } from "@/components/ui/skeleton";

export default function TechDashboardLoading() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="space-y-2">
        <Skeleton className="h-10 w-56 rounded-lg" />
        <Skeleton className="h-4 w-40 rounded-md" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-card p-6 rounded-2xl border border-border/50 h-32">
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-card p-6 rounded-2xl border border-border/50 h-40">
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
