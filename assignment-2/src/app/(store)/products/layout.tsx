import { ReactNode, Suspense } from "react";
import { getFilterFacets } from "@/lib/services/product.service";
import ProductsSidebar from "@/components/store/ProductsSidebar";

export default async function ProductsLayout({ children }: { children: ReactNode }) {
  let facets: { categories: { name: string; subCategories: string[] }[]; brands: string[] } = {
    categories: [],
    brands: [],
  };
  try {
    facets = await getFilterFacets();
  } catch {
    // fallback if DB not yet seeded
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <Suspense fallback={<div className="w-full lg:w-64 h-96 bg-white rounded-2xl border border-slate-200 animate-pulse" />}>
          <ProductsSidebar categories={facets.categories} brands={facets.brands} />
        </Suspense>
        <div className="flex-1 min-w-0 w-full">{children}</div>
      </div>
    </div>
  );
}
