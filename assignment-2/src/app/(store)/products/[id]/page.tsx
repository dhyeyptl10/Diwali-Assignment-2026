import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Star, CheckCircle2, PackageCheck } from "lucide-react";
import {
  getProductById,
  getRelatedProducts,
  listProducts,
} from "@/lib/services/product.service";
import { getProductReviews, hasDeliveredPurchase } from "@/lib/services/review.service";
import { getCurrentUser } from "@/lib/auth-helpers";
import ProductPurchasePanel from "@/components/store/ProductPurchasePanel";
import ProductCard from "@/components/store/ProductCard";
import { ReviewForm, DeleteOwnReviewButton } from "@/components/store/ReviewForm";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 12 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

async function ReviewsAndRelated({
  productId,
  productCategory,
}: {
  productId: string;
  productCategory: string;
}) {
  const [reviews, user, product] = await Promise.all([
    getProductReviews(productId),
    getCurrentUser(),
    getProductById(productId),
  ]);

  const canReview = user ? await hasDeliveredPurchase(user.id, productId) : false;
  const userReview = user
    ? reviews.find((r) =>
        typeof r.user === "string" ? r.user === user.id : r.user._id === user.id
      ) || null
    : null;

  const related = product
    ? await getRelatedProducts(product, 4)
    : [];

  return (
    <div className="space-y-12 mt-12">
      {/* Reviews */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Only verified buyers with a delivered order can leave a review.
            </p>
          </div>
          {product && (
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({product.numReviews} reviews)</span>
            </div>
          )}
        </div>

        {canReview ? (
          <div className="mb-8">
            <ReviewForm productId={productId} existingReview={userReview} />
          </div>
        ) : (
          <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            {user
              ? "Purchase and receive this product to unlock verified buyer reviews."
              : "Sign in with an account that has received this product to write a review."}
          </div>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">
            No reviews yet. Be the first verified buyer to share feedback!
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => {
              const authorName = typeof rev.user === "string" ? "Customer" : rev.user.name;
              const authorId = typeof rev.user === "string" ? rev.user : rev.user._id;
              const isOwner = user?.id === authorId;

              return (
                <div key={rev._id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900">{authorName}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified Purchase
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                      {isOwner && (
                        <DeleteOwnReviewButton reviewId={rev._id} productId={productId} />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-5 capitalize">
            More in {productCategory}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.slice(0, 3).map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <div>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
              <img
                src={product.images[0] || "/images/logo.svg"}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase Panel */}
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">
                <span>{product.category}</span>
                <span>/</span>
                <span>{product.subCategory}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span>Brand: <strong className="text-slate-900">{product.brand}</strong></span>
                <span className="flex items-center gap-1 text-amber-500 font-semibold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {product.rating.toFixed(1)}
                  <span className="text-slate-400 font-normal">({product.numReviews})</span>
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                ${product.price.toFixed(2)}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  product.stock > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                <PackageCheck className="w-3.5 h-3.5" />
                {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>

            <div className="pt-2 border-t border-slate-100">
              <ProductPurchasePanel product={product} />
            </div>
          </div>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mt-12 h-48 bg-white rounded-2xl border border-slate-200 animate-pulse" />
        }
      >
        <ReviewsAndRelated productId={product._id} productCategory={product.category} />
      </Suspense>
    </div>
  );
}
