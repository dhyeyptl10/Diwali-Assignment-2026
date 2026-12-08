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
      className="relative flex flex-col items-center justify-center px-2 py-1 text-slate-700 hover:text-[#ff3f6c] transition-colors"
      aria-label="Shopping bag"
    >
      <div className="relative">
        <ShoppingBag className="w-5 h-5" />
        {hasHydrated && count > 0 && (
          <span className="absolute -top-1.5 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-[#ff3f6c] rounded-full">
            {count}
          </span>
        )}
      </div>
      <span className="text-[10px] font-bold tracking-wide mt-0.5 hidden sm:block">Bag</span>
    </Link>
  );
}
