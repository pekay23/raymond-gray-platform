import { Skeleton } from "@/components/ui/skeleton";

export default function AdminUsersLoading() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-4 w-64 rounded-md" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-10 w-48 rounded-lg" />
          <Skeleton className="h-10 w-28 rounded-lg" />
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
        <div className="bg-muted/20 border-b border-border/50 p-4 flex gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-4 rounded-md flex-1" />
          ))}
        </div>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="p-4 border-b border-border/30 flex gap-4">
            <Skeleton className="h-4 rounded-md flex-1" />
            <Skeleton className="h-4 rounded-md flex-1" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-4 w-16 rounded-md" />
            <Skeleton className="h-8 w-20 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
