export default function ClientRequestsLoading() {
  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto animate-pulse">
      <div className="h-8 w-40 bg-neutral-200 rounded-lg mb-2" />
      <div className="h-4 w-72 bg-neutral-200 rounded mb-8" />
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-neutral-200">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neutral-100 rounded-full" />
                <div>
                  <div className="h-5 w-28 bg-neutral-200 rounded" />
                  <div className="h-3 w-40 bg-neutral-100 rounded mt-1" />
                </div>
              </div>
              <div className="h-6 w-20 bg-neutral-100 rounded-full" />
            </div>
            <div className="bg-neutral-50 p-4 rounded-lg">
              <div className="h-4 w-full bg-neutral-100 rounded mb-2" />
              <div className="h-4 w-3/4 bg-neutral-100 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
