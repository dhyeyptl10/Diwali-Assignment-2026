import Link from "next/link";
import { Star } from "lucide-react";
import type { IProductDTO } from "@/types";
import WishlistToggleButton from "./WishlistToggleButton";
import QuickAddButton from "./QuickAddButton";

export default function ProductCard({ product }: { product: IProductDTO }) {
  const image = product.images[0] || "/images/logo.svg";
  const mrp = Math.round(product.price * 1.25);

  return (
    <div className="group bg-white border border-slate-100 hover:shadow-[0_6px_24px_rgba(15,23,42,0.08)] transition-all duration-200 flex flex-col overflow-hidden rounded-lg">
      <Link href={`/products/${product._id}`} className="relative aspect-[3/4] bg-slate-100 overflow-hidden block">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Myntra-style top-right wishlist */}
        <div className="absolute top-2.5 right-2.5">
          <WishlistToggleButton productId={product._id} />
        </div>

        {/* Stock pill */}
        {product.stock === 0 ? (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-900/85 text-white">
            Sold Out
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#ff3f6c] text-white">
            Only {product.stock} left!
          </span>
        ) : null}

        {/* Myntra-style bottom-left rating pill */}
        <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/90 backdrop-blur-xs text-[11px] font-bold text-slate-800 shadow-xs">
          <span>{product.rating.toFixed(1)}</span>
          <Star className="w-3 h-3 fill-teal-600 text-teal-600" />
          <span className="text-slate-300">|</span>
          <span className="font-semibold text-slate-600">{product.numReviews || 12}</span>
        </div>
      </Link>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 truncate">
            {product.brand}
          </h3>
          <Link
            href={`/products/${product._id}`}
            className="text-xs text-slate-500 hover:text-[#ff3f6c] line-clamp-1 block mt-0.5"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-sm font-extrabold text-slate-900 tabular-nums">
              ${product.price.toFixed(2)}
            </span>
            <span className="text-[11px] text-slate-400 line-through tabular-nums">
              ${mrp.toFixed(0)}
            </span>
            <span className="text-[11px] font-bold text-[#ff905a]">
              (20% OFF)
            </span>
          </div>
        </div>

        <QuickAddButton product={product} />
      </div>
    </div>
  );
}
