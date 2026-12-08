"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Check, Minus, Plus } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { IProductDTO } from "@/types";
import WishlistToggleButton from "./WishlistToggleButton";

export default function ProductPurchasePanel({ product }: { product: IProductDTO }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0] || "Standard"
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Variant Selector */}
      {product.variants.length > 0 && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Variant
          </label>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => {
              const active = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? "bg-rose-50 border-[#ff3f6c] text-[#ff3f6c]"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-400"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      {!outOfStock && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Quantity
          </label>
          <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
              disabled={quantity <= 1}
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 text-sm font-semibold text-slate-900 tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              aria-label="Increase quantity"
              className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
              disabled={quantity >= product.stock}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
            outOfStock
              ? "bg-slate-200 text-slate-500 cursor-not-allowed"
              : added
              ? "bg-emerald-600 text-white shadow-sm"
              : "bg-[#ff3f6c] hover:bg-[#e6335d] text-white shadow-sm"
          }`}
        >
          {outOfStock ? (
            "Out of Stock"
          ) : added ? (
            <>
              <Check className="w-4 h-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </>
          )}
        </button>

        <WishlistToggleButton productId={product._id} className="p-3.5 rounded-xl" />
      </div>
    </div>
  );
}
