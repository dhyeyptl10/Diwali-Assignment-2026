import { connectToDatabase } from "@/lib/mongodb";
import Review, { IReview } from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import type { IReviewDTO } from "@/types";
import mongoose from "mongoose";

export function serializeReview(doc: IReview | Record<string, unknown>): IReviewDTO {
  const obj = doc as unknown as Record<string, unknown>;
  const rawUser = obj.user;
  let user: IReviewDTO["user"] = "";
  if (rawUser && typeof rawUser === "object" && "_id" in (rawUser as Record<string, unknown>)) {
    const u = rawUser as Record<string, unknown>;
    user = {
      _id: String(u._id),
      name: String(u.name || "Customer"),
      image: u.image ? String(u.image) : undefined,
    };
  } else {
    user = String(rawUser || "");
  }

  return {
    _id: String(obj._id),
    product: String(obj.product),
    user,
    rating: Number(obj.rating),
    comment: String(obj.comment),
    createdAt: obj.createdAt ? new Date(obj.createdAt as string).toISOString() : new Date().toISOString(),
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt as string).toISOString() : new Date().toISOString(),
  };
}

export async function recalculateProductRating(productId: string) {
  await connectToDatabase();
  const agg = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = agg[0]?.avgRating ? Math.round(agg[0].avgRating * 10) / 10 : 0;
  const count = agg[0]?.count || 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avg,
    numReviews: count,
  });
}

export async function getProductReviews(productId: string): Promise<IReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();
  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();
  return docs.map((d) => serializeReview(d));
}

export async function hasDeliveredPurchase(userId: string, productId: string): Promise<boolean> {
  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(productId)) {
    return false;
  }
  await connectToDatabase();
  const order = await Order.findOne({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  })
    .select("_id")
    .lean();
  return Boolean(order);
}

export async function upsertUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}) {
  const { userId, productId, rating, comment } = params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { success: false as const, message: "Product not found." };
  }

  const eligible = await hasDeliveredPurchase(userId, productId);
  if (!eligible) {
    return {
      success: false as const,
      message: "Only verified buyers with a delivered order can review this product.",
    };
  }

  await connectToDatabase();
  const doc = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { rating, comment },
    { upsert: true, new: true, runValidators: true }
  )
    .populate("user", "name image")
    .lean();

  await recalculateProductRating(productId);
  return { success: true as const, review: serializeReview(doc!) };
}

export async function deleteReviewById(params: {
  reviewId: string;
  actorId: string;
  isAdmin: boolean;
}) {
  const { reviewId, actorId, isAdmin } = params;
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { success: false as const, message: "Review not found." };
  }

  await connectToDatabase();
  const review = await Review.findById(reviewId).lean();
  if (!review) {
    return { success: false as const, message: "Review not found." };
  }

  if (!isAdmin && review.user.toString() !== actorId) {
    return { success: false as const, message: "You can only delete your own review." };
  }

  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(review.product.toString());
  return { success: true as const, productId: review.product.toString() };
}
