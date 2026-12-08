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
      aria-label={`Add ${product.name} to bag`}
      className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
        outOfStock
          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
          : added
          ? "bg-emerald-600 text-white"
          : "bg-[#ff3f6c] text-white hover:bg-[#e6335d]"
      }`}
    >
      {added ? (
        <>
          <Check className="w-3.5 h-3.5" />
          Added to Bag
        </>
      ) : (
        <>
          <ShoppingBag className="w-3.5 h-3.5" />
          {outOfStock ? "Out of Stock" : "Add to Bag"}
        </>
      )}
    </button>
  );
}
