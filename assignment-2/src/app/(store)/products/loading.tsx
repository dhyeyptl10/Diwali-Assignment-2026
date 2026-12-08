export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-12 bg-white rounded-xl border border-slate-200 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-80 bg-white rounded-2xl border border-slate-200 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
