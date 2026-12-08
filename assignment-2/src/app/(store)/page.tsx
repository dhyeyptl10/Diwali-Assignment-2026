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
  Star,
} from "lucide-react";
import { listProducts, getFilterFacets } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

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

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/60 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-indigo-700 border border-indigo-200/80 shadow-xs mb-5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              New Season Collection · Free Shipping $100+
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] mb-5">
              Curated Essentials,{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Delivered to Your Door.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
              Discover flagship electronics, everyday fashion, and modern home
              goods with Cash on Delivery checkout, live order tracking, and 7-day returns.
            </p>
            <div className="flex flex-wrap items-center gap-3 mb-10">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all"
              >
                Shop All Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all"
              >
                Browse Categories
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-lg">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">Fast Delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">Cash on Delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">7-Day Returns</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            {spotlight ? (
              <Link
                href={`/products/${spotlight._id}`}
                className="group block bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xl shadow-slate-900/5 hover:border-indigo-300 transition-all"
              >
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 mb-4 relative">
                  <img
                    src={spotlight.images[0] || "/images/logo.svg"}
                    alt={spotlight.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-indigo-700 shadow-sm">
                    Top Rated Pick
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      {spotlight.brand} · {spotlight.category}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 truncate mt-0.5">
                      {spotlight.name}
                    </h2>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xl font-extrabold text-slate-900">
                      ${spotlight.price.toFixed(2)}
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {spotlight.rating.toFixed(1)}
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <Truck className="w-6 h-6 text-indigo-600 mb-3" />
                  <h3 className="font-semibold text-slate-900 text-sm">Fast Delivery</h3>
                  <p className="text-xs text-slate-500 mt-1">Free shipping over $100.</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 mb-3" />
                  <h3 className="font-semibold text-slate-900 text-sm">Cash on Delivery</h3>
                  <p className="text-xs text-slate-500 mt-1">Pay safely at your door.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Shop by Category</h2>
              <p className="text-sm text-slate-500 mt-0.5">Explore our curated product departments</p>
            </div>
            <Link href="/categories" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              All Categories →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              return (
                <Link
                  key={cat.name}
                  href={`/categories/${encodeURIComponent(cat.name)}`}
                  className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center mb-3 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-base font-bold text-slate-900 capitalize mb-1">
                    {cat.name}
                  </div>
                  <div className="text-xs text-slate-500 capitalize">
                    {cat.subCategories.join(" · ")}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-0.5">Top rated items loved by our customers</p>
          </div>
          <Link href="/products?sort=rating" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View All →
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 text-sm">
            No products found yet. Run <code className="px-1.5 py-0.5 bg-slate-100 rounded">npm run seed</code> to populate sample products.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">New Arrivals</h2>
              <p className="text-sm text-slate-500 mt-0.5">Freshly added to our catalog</p>
            </div>
            <Link href="/products?sort=newest" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
