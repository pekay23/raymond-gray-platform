export default function ClientProfileLoading() {
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8 animate-pulse">
      <div className="h-8 w-32 bg-neutral-200 rounded-lg" />
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="bg-neutral-900 h-32 relative">
          <div className="absolute -bottom-12 left-8 w-24 h-24 bg-white p-1 rounded-full">
            <div className="w-full h-full bg-neutral-200 rounded-full" />
          </div>
        </div>
        <div className="pt-16 pb-8 px-8">
          <div className="h-7 w-48 bg-neutral-200 rounded mb-2" />
          <div className="h-4 w-24 bg-neutral-200 rounded mb-8" />
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-neutral-50 rounded-lg border border-neutral-100">
                <div className="w-5 h-5 bg-neutral-200 rounded" />
                <div className="flex-1">
                  <div className="h-3 w-24 bg-neutral-200 rounded mb-2" />
                  <div className="h-4 w-48 bg-neutral-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-neutral-200 p-8">
        <div className="h-6 w-44 bg-neutral-200 rounded mb-6" />
        <div className="h-4 w-64 bg-slate-100 rounded" />
      </div>
    </div>
  );
}
