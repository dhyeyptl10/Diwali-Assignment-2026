import Link from "next/link";
import { Suspense } from "react";
import { listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import ProductsToolbar from "@/components/store/ProductsToolbar";

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === "string" ? sp.search : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const subCategory = typeof sp.subCategory === "string" ? sp.subCategory : undefined;
  const brand = typeof sp.brand === "string" ? sp.brand : undefined;
  const sort = typeof sp.sort === "string" ? sp.sort : "newest";
  const page = typeof sp.page === "string" ? Number(sp.page) || 1 : 1;
  const minPrice = typeof sp.minPrice === "string" && sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = typeof sp.maxPrice === "string" && sp.maxPrice ? Number(sp.maxPrice) : undefined;

  let data: Awaited<ReturnType<typeof listProducts>> = {
    products: [],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  try {
    data = await listProducts({
      search,
      category,
      subCategory,
      brand,
      minPrice,
      maxPrice,
      sort,
      page,
      limit: 9,
    });
  } catch {
    // Graceful fallback if DB is unreachable at build time
  }

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (subCategory) params.set("subCategory", subCategory);
    if (brand) params.set("brand", brand);
    if (minPrice !== undefined) params.set("minPrice", String(minPrice));
    if (maxPrice !== undefined) params.set("maxPrice", String(maxPrice));
    if (sort) params.set("sort", sort);
    params.set("page", String(targetPage));
    return `/products?${params.toString()}`;
  };

  return (
    <div>
      <Suspense fallback={<div className="h-14 bg-white rounded-2xl border border-slate-200 mb-6 animate-pulse" />}>
        <ProductsToolbar total={data.total} />
      </Suspense>

      {data.products.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <h2 className="text-lg font-bold text-slate-900 mb-2">No products found</h2>
          <p className="text-sm text-slate-500 mb-5">
            Try clearing your search or filter criteria.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {Array.from({ length: data.totalPages }).map((_, idx) => {
                const p = idx + 1;
                const active = p === data.page;
                return (
                  <Link
                    key={p}
                    href={buildPageHref(p)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
