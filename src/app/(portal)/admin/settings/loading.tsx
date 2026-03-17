export default function AdminSettingsLoading() {
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-pulse">
      <div className="h-8 w-56 bg-neutral-200 rounded-lg mb-2" />
      <div className="h-4 w-80 bg-neutral-200 rounded mb-8" />
      <div className="space-y-8">
        <div className="bg-white p-8 rounded-xl border border-neutral-200">
          <div className="h-6 w-32 bg-neutral-200 rounded mb-6" />
          <div className="grid md:grid-cols-2 gap-4">
            <div className="h-12 bg-neutral-100 rounded-lg" />
            <div className="h-12 bg-neutral-100 rounded-lg" />
          </div>
          <div className="mt-4 h-10 w-36 bg-neutral-200 rounded-lg" />
        </div>
        <div className="bg-white p-8 rounded-xl border border-neutral-200">
          <div className="h-6 w-24 bg-neutral-200 rounded mb-6" />
          <div className="space-y-4">
            <div className="h-12 bg-neutral-100 rounded-lg" />
            <div className="grid md:grid-cols-2 gap-4">
              <div className="h-12 bg-neutral-100 rounded-lg" />
              <div className="h-12 bg-neutral-100 rounded-lg" />
            </div>
          </div>
          <div className="mt-4 h-10 w-40 bg-neutral-200 rounded-lg" />
        </div>
        <div className="bg-neutral-900 p-8 rounded-xl">
          <div className="h-6 w-32 bg-neutral-700 rounded mb-4" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="h-16 bg-neutral-800 rounded" />
            <div className="h-16 bg-neutral-800 rounded" />
            <div className="h-16 bg-neutral-800 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
