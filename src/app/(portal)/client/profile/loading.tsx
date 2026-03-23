import { Skeleton } from "@/components/ui/skeleton";

export default function ClientProfileLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <Skeleton className="h-8 w-32 rounded-lg" />

      <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
        <div className="bg-foreground/5 h-32 relative">
          <div className="absolute -bottom-12 left-8 w-24 h-24 bg-card p-1 rounded-full">
            <Skeleton className="w-full h-full rounded-full" />
          </div>
        </div>
        <div className="pt-16 pb-8 px-8">
          <Skeleton className="h-7 w-48 rounded-md mb-2" />
          <Skeleton className="h-4 w-24 rounded-md mb-8" />
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg border border-border/30">
                <Skeleton className="w-5 h-5 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-24 rounded-md" />
                  <Skeleton className="h-4 w-48 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 p-8">
        <Skeleton className="h-6 w-44 rounded-md mb-6" />
        <Skeleton className="h-4 w-64 rounded-md" />
      </div>
    </div>
  );
}
