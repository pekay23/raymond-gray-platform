export default function ClientDashboardLoading() {
  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen animate-pulse">
      <div>
        <div className="h-10 w-56 bg-neutral-200 rounded-lg" />
        <div className="h-4 w-40 bg-neutral-200 rounded mt-2" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-neutral-200 h-32" />
        ))}
      </div>

      <div className="bg-neutral-900 rounded-2xl h-64" />

      <div className="bg-white rounded-2xl border border-neutral-200 h-80" />
    </div>
  );
}
