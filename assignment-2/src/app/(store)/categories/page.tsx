import Link from "next/link";
import { getFilterFacets } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesIndexPage() {
  let categories: { name: string; subCategories: string[] }[] = [];
  try {
    const facets = await getFilterFacets();
    categories = facets.categories;
  } catch {
    // Graceful fallback if DB is unreachable at build time
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">All Categories</h1>
      <p className="text-sm text-slate-500 mb-8">
        Browse products organized by department and subcategory.
      </p>

      {categories.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 text-sm">
          No categories available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div key={cat.name} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <Link
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="text-xl font-bold text-slate-900 hover:text-indigo-600 capitalize block mb-3"
              >
                {cat.name}
              </Link>
              <div className="flex flex-wrap gap-2">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub}
                    href={`/categories/${encodeURIComponent(cat.name)}/${encodeURIComponent(sub)}`}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 capitalize"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
