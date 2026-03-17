export default function InquiriesLoading() {
  return (
    <div className="p-4 md:p-8 min-h-screen animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="h-8 w-40 bg-neutral-200 rounded-lg" />
          <div className="h-4 w-48 bg-neutral-200 rounded mt-2" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-64 bg-neutral-200 rounded-lg" />
          <div className="h-10 w-10 bg-neutral-200 rounded-lg" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 border-b border-neutral-100">
            <div className="h-4 w-24 bg-neutral-200 rounded" />
            <div className="h-4 w-32 bg-neutral-200 rounded" />
            <div className="h-4 flex-1 bg-neutral-200 rounded" />
            <div className="h-8 w-20 bg-neutral-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
