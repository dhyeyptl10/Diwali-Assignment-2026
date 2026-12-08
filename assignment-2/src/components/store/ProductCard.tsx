import Link from "next/link";
import { Star } from "lucide-react";
import type { IProductDTO } from "@/types";
import WishlistToggleButton from "./WishlistToggleButton";
import QuickAddButton from "./QuickAddButton";

export default function ProductCard({ product }: { product: IProductDTO }) {
  const image = product.images[0] || "/images/logo.svg";

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-lg hover:-translate-y-0.5 hover:border-indigo-200 transition-all duration-200 flex flex-col">
      <Link href={`/products/${product._id}`} className="relative aspect-[4/3] bg-slate-100 overflow-hidden block">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <WishlistToggleButton productId={product._id} />
        </div>
        {product.stock === 0 ? (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/85 text-white backdrop-blur-sm">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/90 text-white backdrop-blur-sm">
            Only {product.stock} left
          </span>
        ) : null}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
          <span className="uppercase tracking-wider font-semibold text-indigo-600 text-[11px]">
            {product.category} · {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold text-[11px]">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1 mb-1 text-[15px]"
        >
          {product.name}
        </Link>

        <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1 leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
          <span className="text-lg font-extrabold text-slate-900 tabular-nums">
            ${product.price.toFixed(2)}
          </span>
          <QuickAddButton product={product} />
        </div>
      </div>
    </div>
  );
}
