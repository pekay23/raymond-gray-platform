export default function AdminDashboardLoading() {
  return (
    <div className="p-4 md:p-8 space-y-8 bg-neutral-50 min-h-screen animate-pulse">
      <div className="flex justify-between items-center">
        <div>
          <div className="h-10 w-64 bg-neutral-200 rounded-lg" />
          <div className="h-4 w-48 bg-neutral-200 rounded mt-2" />
        </div>
        <div className="h-10 w-48 bg-neutral-200 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-neutral-200 h-40" />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl border border-neutral-200 h-80" />
          <div className="bg-white rounded-3xl border border-neutral-200 h-96" />
        </div>
        <div className="bg-white rounded-3xl border border-neutral-200 h-96" />
      </div>
    </div>
  );
}
