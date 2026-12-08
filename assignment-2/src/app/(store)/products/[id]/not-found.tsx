import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Product Not Found</h1>
      <p className="text-sm text-slate-500 mb-6">
        The product you are looking for does not exist or is no longer available.
      </p>
      <Link
        href="/products"
        className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
      >
        Browse Products
      </Link>
    </div>
  );
}
