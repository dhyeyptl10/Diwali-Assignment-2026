export default function ProductDetailLoading() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="aspect-square bg-slate-100 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-4 w-32 bg-slate-100 rounded" />
          <div className="h-8 w-3/4 bg-slate-100 rounded" />
          <div className="h-8 w-28 bg-slate-100 rounded" />
          <div className="h-24 w-full bg-slate-100 rounded" />
        </div>
      </div>
    </div>
  );
}
