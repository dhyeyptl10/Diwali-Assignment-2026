"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";

interface ProductsSidebarProps {
  categories: { name: string; subCategories: string[] }[];
  brands: string[];
}

export default function ProductsSidebar({ categories, brands }: ProductsSidebarProps) {
  const router = useRouter();
  const sp = useSearchParams();

  const activeCategory = sp.get("category") || "";
  const activeSub = sp.get("subCategory") || "";
  const activeBrand = sp.get("brand") || "";
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");

  const buildUrl = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    next.delete("page");
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      buildUrl({
        minPrice: minPrice.trim() || null,
        maxPrice: maxPrice.trim() || null,
      })
    );
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
            <SlidersHorizontal className="w-4 h-4 text-[#ff3f6c]" />
            Filters
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#ff3f6c] hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            CLEAR ALL
          </Link>
        </div>

        {/* Categories & Subcategories */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
            Categories
          </h3>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link
                href={buildUrl({ category: null, subCategory: null })}
                className={`block px-2.5 py-1.5 rounded-lg capitalize ${
                  !activeCategory
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                All Categories
              </Link>
            </li>
            {categories.map((cat) => {
              const catSelected = activeCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <li key={cat.name}>
                  <Link
                    href={buildUrl({ category: cat.name, subCategory: null })}
                    className={`block px-2.5 py-1.5 rounded-lg capitalize ${
                      catSelected && !activeSub
                        ? "bg-indigo-50 text-indigo-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-50 font-medium"
                    }`}
                  >
                    {cat.name}
                  </Link>
                  {cat.subCategories.length > 0 && (
                    <ul className="ml-3 mt-1 space-y-1 border-l border-slate-200 pl-2.5">
                      {cat.subCategories.map((sub) => {
                        const subSelected =
                          catSelected && activeSub.toLowerCase() === sub.toLowerCase();
                        return (
                          <li key={sub}>
                            <Link
                              href={buildUrl({ category: cat.name, subCategory: sub })}
                              className={`block px-2 py-1 rounded-md text-xs capitalize ${
                                subSelected
                                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                                  : "text-slate-500 hover:text-slate-900"
                              }`}
                            >
                              {sub}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Brands */}
        {brands.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Brands
            </h3>
            <ul className="space-y-1 text-sm max-h-44 overflow-y-auto">
              {brands.map((b) => {
                const selected = activeBrand.toLowerCase() === b.toLowerCase();
                return (
                  <li key={b}>
                    <Link
                      href={buildUrl({ brand: selected ? null : b })}
                      className={`block px-2.5 py-1.5 rounded-lg text-xs ${
                        selected
                          ? "bg-indigo-50 text-indigo-700 font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {b}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Price Filter */}
        <form onSubmit={applyPrice} className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Price Range ($)
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min"
              aria-label="Minimum price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              min="0"
              placeholder="Max"
              aria-label="Maximum price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
          >
            Apply Price
          </button>
        </form>
      </div>
    </aside>
  );
}
