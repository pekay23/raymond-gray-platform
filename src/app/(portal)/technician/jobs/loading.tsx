import { Skeleton } from "@/components/ui/skeleton";

export default function TechJobsLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Skeleton className="h-7 w-48 rounded-lg" />

      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-card p-6 rounded-xl border border-border/50">
            <div className="flex justify-between items-start">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-24 rounded-md" />
                  <Skeleton className="h-4 w-32 rounded-md" />
                </div>
                <Skeleton className="h-5 w-48 rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-3 w-28 rounded-md" />
              </div>
              <Skeleton className="w-5 h-5 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
