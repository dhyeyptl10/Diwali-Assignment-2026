"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartBadgeLink() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const count = hasHydrated ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;

  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
      aria-label="Shopping cart"
    >
      <ShoppingBag className="w-5 h-5" />
      <span className="hidden sm:inline">Cart</span>
      {hasHydrated && count > 0 && (
        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-white bg-indigo-600 rounded-full">
          {count}
        </span>
      )}
    </Link>
  );
}
