export default function TechJobDetailLoading() {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto animate-pulse">
      <div className="h-5 w-20 bg-neutral-200 rounded mb-6" />
      <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-6 w-24 bg-blue-100 rounded" />
          <div className="h-4 w-36 bg-neutral-100 rounded" />
        </div>
        <div>
          <div className="h-7 w-56 bg-neutral-200 rounded mb-2" />
          <div className="h-4 w-full bg-neutral-100 rounded mb-1" />
          <div className="h-4 w-3/4 bg-neutral-100 rounded" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-neutral-50 rounded-lg">
            <div className="h-3 w-16 bg-neutral-200 rounded mb-2" />
            <div className="h-5 w-32 bg-neutral-200 rounded" />
          </div>
          <div className="p-4 bg-neutral-50 rounded-lg">
            <div className="h-3 w-16 bg-neutral-200 rounded mb-2" />
            <div className="h-5 w-24 bg-neutral-200 rounded" />
          </div>
        </div>
        <div className="h-12 w-full bg-neutral-200 rounded-lg" />
      </div>
    </div>
  );
}
