"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistToggleButton({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(productId));
  const toggle = useWishlistStore((s) => s.toggle);

  const active = hasHydrated && isWishlisted;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`p-2 rounded-full border transition-colors ${
        active
          ? "bg-rose-50 border-rose-200 text-rose-600"
          : "bg-white/90 border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200"
      } ${className}`}
    >
      <Heart className={`w-4 h-4 ${active ? "fill-rose-500" : ""}`} />
    </button>
  );
}
