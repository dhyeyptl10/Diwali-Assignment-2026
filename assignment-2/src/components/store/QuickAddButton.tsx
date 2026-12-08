"use client";

import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { IProductDTO } from "@/types";

export default function QuickAddButton({ product }: { product: IProductDTO }) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;

    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant: product.variants[0] || "Standard",
      quantity: 1,
      stock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleQuickAdd}
      disabled={outOfStock}
      aria-label={`Add ${product.name} to cart`}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
        outOfStock
          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
          : added
          ? "bg-emerald-600 text-white shadow-sm"
          : "bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white"
      }`}
    >
      {added ? (
        <>
          <Check className="w-3.5 h-3.5" />
          Added
        </>
      ) : (
        <>
          <ShoppingBag className="w-3.5 h-3.5" />
          {outOfStock ? "Sold Out" : "Add"}
        </>
      )}
    </button>
  );
}
