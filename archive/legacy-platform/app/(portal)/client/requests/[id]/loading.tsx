import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Back link */}
      <Skeleton className="h-4 w-32 rounded-md" />

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-4 w-12 rounded-md" />
        </div>
        <Skeleton className="h-8 w-72 rounded-lg" />
      </div>

      {/* Details card */}
      <Skeleton className="h-64 rounded-xl" />

      {/* Timeline card */}
      <Skeleton className="h-40 rounded-xl" />
    </div>
  );
}
