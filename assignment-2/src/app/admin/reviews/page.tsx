import { Star } from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";
import DeleteAdminReviewButton from "@/components/admin/DeleteAdminReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  const reviews = await Review.find({})
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500 mt-1">
          Moderate customer reviews (deleting recalculates product average rating)
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {reviews.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No reviews submitted yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((r) => {
              const userObj = r.user as unknown as { name?: string; email?: string } | null;
              const prodObj = r.product as unknown as { _id?: unknown; name?: string } | null;
              const productId = prodObj?._id ? String(prodObj._id) : "";

              return (
                <div key={r._id.toString()} className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900">
                        {prodObj?.name || "Product"}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {r.rating}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{r.comment}</p>
                    <p className="text-xs text-slate-400">
                      By {userObj?.name || "Customer"} ({userObj?.email || ""}) ·{" "}
                      {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <DeleteAdminReviewButton
                    reviewId={r._id.toString()}
                    productId={productId}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
