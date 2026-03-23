import { Skeleton } from "@/components/ui/skeleton";

export default function TechJobDetailLoading() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <Skeleton className="h-5 w-20 rounded-md" />

      <div className="bg-card rounded-xl border border-border/50 p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-24 rounded-md" />
          <Skeleton className="h-4 w-36 rounded-md" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-7 w-56 rounded-md" />
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-3/4 rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/30 rounded-lg space-y-2">
            <Skeleton className="h-3 w-16 rounded-md" />
            <Skeleton className="h-5 w-32 rounded-md" />
          </div>
          <div className="p-4 bg-muted/30 rounded-lg space-y-2">
            <Skeleton className="h-3 w-16 rounded-md" />
            <Skeleton className="h-5 w-24 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
