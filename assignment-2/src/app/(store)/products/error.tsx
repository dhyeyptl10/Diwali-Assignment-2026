"use client";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center">
      <h2 className="text-lg font-bold text-slate-900 mb-2">
        Could not load products
      </h2>
      <p className="text-sm text-slate-500 mb-5">
        {error.message || "An unexpected error occurred while loading products."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
      >
        Try Again
      </button>
    </div>
  );
}
