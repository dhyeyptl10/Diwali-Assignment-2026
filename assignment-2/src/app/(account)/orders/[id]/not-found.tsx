import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Order Not Found</h1>
      <p className="text-sm text-slate-500 mb-6">
        This order does not exist or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
