"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { IProductDTO } from "@/types";

export default function WishlistPage() {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const remove = useWishlistStore((s) => s.remove);

  const [products, setProducts] = useState<IProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;
    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    fetch("/api/products?limit=50")
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data) => {
        const all: IProductDTO[] = data.products || [];
        setProducts(all.filter((p) => productIds.includes(p._id)));
      })
      .finally(() => setLoading(false));
  }, [hasHydrated, productIds]);

  if (!hasHydrated || loading) {
    return <div className="h-48 bg-white rounded-2xl border border-slate-200 animate-pulse" />;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <p className="text-sm text-slate-500 mt-1">{products.length} saved products</p>
      </div>

      {products.length === 0 ? (
        <div className="py-12 text-center">
          <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500 mb-4">Your wishlist is empty.</p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => (
            <div
              key={product._id}
              className="border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
            >
              <Link href={`/products/${product._id}`} className="aspect-[4/3] bg-slate-100 block">
                <img
                  src={product.images[0] || "/images/logo.svg"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <Link
                    href={`/products/${product._id}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600 text-sm line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-base font-bold text-slate-900 mt-1">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <Link
                    href={`/products/${product._id}`}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    View Product
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
