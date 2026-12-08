import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Laptop,
  Shirt,
  Watch,
  Lamp,
  Tag,
} from "lucide-react";
import { listProducts, getFilterFacets } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

const CATEGORY_ACCENTS: Record<string, string> = {
  fashion: "from-rose-500 to-pink-600",
  electronics: "from-indigo-500 to-blue-600",
  accessories: "from-amber-500 to-orange-600",
  home: "from-emerald-500 to-teal-600",
};

function getCategoryIcon(name: string) {
  const key = name.toLowerCase();
  if (key.includes("elect")) return Laptop;
  if (key.includes("fash")) return Shirt;
  if (key.includes("access")) return Watch;
  if (key.includes("home")) return Lamp;
  return Tag;
}

export default async function HomePage() {
  let featuredProducts: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  let newArrivals: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  let categories: { name: string; subCategories: string[] }[] = [];

  try {
    const [topRated, newest, facets] = await Promise.all([
      listProducts({ sort: "rating", limit: 4 }),
      listProducts({ sort: "newest", limit: 4 }),
      getFilterFacets(),
    ]);
    featuredProducts = topRated.products;
    newArrivals = newest.products;
    categories = facets.categories;
  } catch {
    // Graceful fallback before DB is seeded
  }

  const spotlight = featuredProducts[0];
  const secondarySpot = featuredProducts[1];

  return (
    <div className="bg-white">
      {/* Myntra-Style Editorial Hero Banner */}
      <section className="bg-gradient-to-r from-[#fff0f3] via-white to-[#fff7ed] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#ff3f6c] text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              End of Season Sale · Flat 20% Off
            </span>

            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.08]">
              FASHION, TECH &{" "}
              <span className="text-[#ff3f6c]">EVERYDAY STYLE.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
              Shop curated apparel, footwear, flagship electronics, and modern home
              essentials. Pay via Cash on Delivery with 7-day hassle-free returns.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-md text-xs font-bold uppercase tracking-wider text-white bg-[#ff3f6c] hover:bg-[#e6335d] shadow-md shadow-rose-500/20 transition-all"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/categories/fashion"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md text-xs font-bold uppercase tracking-wider text-slate-800 bg-white border border-slate-300 hover:border-[#ff3f6c] hover:text-[#ff3f6c] transition-all"
              >
                Explore Fashion
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-slate-200/80 max-w-md">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Truck className="w-4 h-4 text-[#ff3f6c] shrink-0" />
                Free Ship $100+
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                Cash on Delivery
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />
                7-Day Returns
              </div>
            </div>
          </div>

          {/* Right Editorial Collage */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {spotlight && (
              <Link
                href={`/products/${spotlight._id}`}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100"
              >
                <img
                  src={spotlight.images[0] || "/images/logo.svg"}
                  alt={spotlight.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#ff905a]">
                    {spotlight.brand} · Bestseller
                  </span>
                  <h2 className="text-sm font-bold truncate mt-0.5">{spotlight.name}</h2>
                  <p className="text-sm font-extrabold mt-0.5">${spotlight.price.toFixed(2)}</p>
                </div>
              </Link>
            )}
            {secondarySpot && (
              <Link
                href={`/products/${secondarySpot._id}`}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100 mt-6"
              >
                <img
                  src={secondarySpot.images[0] || "/images/logo.svg"}
                  alt={secondarySpot.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                    {secondarySpot.brand} · Flat 20% Off
                  </span>
                  <h2 className="text-sm font-bold truncate mt-0.5">{secondarySpot.name}</h2>
                  <p className="text-sm font-extrabold mt-0.5">${secondarySpot.price.toFixed(2)}</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wider text-slate-900">
                Shop By Category
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Handpicked departments for your wardrobe, workspace & home
              </p>
            </div>
            <Link href="/categories" className="text-xs font-bold uppercase tracking-wider text-[#ff3f6c] hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              const grad = CATEGORY_ACCENTS[cat.name.toLowerCase()] || "from-slate-700 to-slate-900";
              return (
                <Link
                  key={cat.name}
                  href={`/categories/${encodeURIComponent(cat.name)}`}
                  className={`group rounded-xl p-5 bg-gradient-to-br ${grad} text-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all`}
                >
                  <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-base font-extrabold uppercase tracking-wide capitalize">
                    {cat.name}
                  </div>
                  <div className="text-xs text-white/85 capitalize mt-1">
                    {cat.subCategories.join(" · ")}
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider mt-3 text-white/95">
                    Explore Now →
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Trending / Deals of the Day */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wider text-slate-900">
              Deals Of The Day
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Top-rated styles & tech picks at flat 20% off
            </p>
          </div>
          <Link href="/products?sort=rating" className="text-xs font-bold uppercase tracking-wider text-[#ff3f6c] hover:underline">
            View All →
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
            No products found yet. Run <code className="px-1.5 py-0.5 bg-white rounded border">npm run seed</code> to populate sample products.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wider text-slate-900">
                New Arrivals
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Fresh drops just added to NovaCart
              </p>
            </div>
            <Link href="/products?sort=newest" className="text-xs font-bold uppercase tracking-wider text-[#ff3f6c] hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
