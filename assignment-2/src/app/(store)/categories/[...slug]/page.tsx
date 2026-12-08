import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] || "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  let products: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  try {
    const res = await listProducts({
      category,
      subCategory,
      limit: 24,
    });
    products = res.products;
  } catch {
    // Graceful fallback if DB is unreachable at build time
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
          <Link href="/categories" className="hover:text-indigo-600">Categories</Link>
          <span>/</span>
          <Link href={`/categories/${encodeURIComponent(category)}`} className="capitalize hover:text-indigo-600">
            {category}
          </Link>
          {subCategory && (
            <>
              <span>/</span>
              <span className="capitalize text-slate-900 font-semibold">{subCategory}</span>
            </>
          )}
        </div>
        <h1 className="text-3xl font-bold text-slate-900 capitalize">
          {subCategory ? `${category} — ${subCategory}` : category}
        </h1>
        <p className="text-sm text-slate-500 mt-1">{products.length} products found</p>
      </div>

      {products.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="text-slate-600 text-sm mb-4">No products found in this category.</p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
