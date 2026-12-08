"use client";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center">
      <h2 className="text-lg font-bold text-slate-900 mb-2">Something went wrong</h2>
      <p className="text-sm text-slate-500 mb-5">
        {error.message || "Unable to load your account page."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
      >
        Try Again
      </button>
    </div>
  );
}
