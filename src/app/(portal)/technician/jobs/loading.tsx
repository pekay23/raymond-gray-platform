export default function TechJobsLoading() {
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-pulse">
      <div className="h-7 w-48 bg-neutral-200 rounded-lg mb-6" />
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-neutral-200">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-5 w-24 bg-neutral-100 rounded" />
                  <div className="h-4 w-32 bg-neutral-100 rounded" />
                </div>
                <div className="h-5 w-48 bg-neutral-200 rounded mb-2" />
                <div className="h-4 w-full bg-neutral-100 rounded mb-3" />
                <div className="h-3 w-28 bg-neutral-100 rounded" />
              </div>
              <div className="w-5 h-5 bg-neutral-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
