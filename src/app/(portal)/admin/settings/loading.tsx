import { Skeleton } from "@/components/ui/skeleton";

export default function AdminSettingsLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56 rounded-lg" />
        <Skeleton className="h-4 w-80 rounded-md" />
      </div>

      <div className="bg-card p-8 rounded-xl border border-border/50">
        <Skeleton className="h-6 w-32 rounded-md mb-6" />
        <div className="grid md:grid-cols-2 gap-4">
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
        </div>
        <Skeleton className="mt-4 h-10 w-36 rounded-lg" />
      </div>

      <div className="bg-card p-8 rounded-xl border border-border/50">
        <Skeleton className="h-6 w-24 rounded-md mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-12 rounded-lg" />
          <div className="grid md:grid-cols-2 gap-4">
            <Skeleton className="h-12 rounded-lg" />
            <Skeleton className="h-12 rounded-lg" />
          </div>
        </div>
        <Skeleton className="mt-4 h-10 w-40 rounded-lg" />
      </div>

      <div className="bg-foreground/5 p-8 rounded-xl">
        <Skeleton className="h-6 w-32 rounded-md mb-4" />
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="h-16 rounded-md" />
          <Skeleton className="h-16 rounded-md" />
          <Skeleton className="h-16 rounded-md" />
        </div>
      </div>
    </div>
  );
}
