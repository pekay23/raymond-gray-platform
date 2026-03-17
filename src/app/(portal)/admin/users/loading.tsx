export default function AdminUsersLoading() {
  return (
    <div className="p-8 bg-neutral-50 min-h-screen animate-pulse">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <div className="h-8 w-48 bg-neutral-200 rounded-lg" />
            <div className="h-4 w-64 bg-neutral-200 rounded mt-2" />
          </div>
          <div className="flex gap-3">
            <div className="h-10 w-48 bg-neutral-200 rounded-lg" />
            <div className="h-10 w-28 bg-neutral-200 rounded-lg" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
          <div className="bg-neutral-50 border-b border-neutral-200 p-4 flex gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-neutral-200 rounded flex-1" />
            ))}
          </div>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="p-4 border-b border-neutral-100 flex gap-4">
              <div className="h-4 bg-neutral-100 rounded flex-1" />
              <div className="h-4 bg-neutral-100 rounded flex-1" />
              <div className="h-6 w-20 bg-neutral-100 rounded-full" />
              <div className="h-4 w-16 bg-neutral-100 rounded" />
              <div className="h-8 w-20 bg-neutral-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
