"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review";
import { upsertUserReview, deleteReviewById } from "@/lib/services/review.service";
import type { ActionResult } from "@/types";

export async function submitReviewAction(
  productId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in to submit a review." };
  }

  const raw = {
    rating: formData.get("rating"),
    comment: String(formData.get("comment") || ""),
  };

  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await upsertUserReview({
      userId: user.id,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
    if (!res.success) {
      return { success: false, message: res.message };
    }
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    return { success: true, message: "Review saved successfully." };
  } catch {
    return { success: false, message: "Failed to submit review." };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  try {
    const res = await deleteReviewById({
      reviewId,
      actorId: user.id,
      isAdmin: user.role === "ADMIN",
    });
    if (!res.success) {
      return { success: false, message: res.message };
    }
    const targetProductId = productId || res.productId;
    if (targetProductId) {
      revalidatePath(`/products/${targetProductId}`);
    }
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted." };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
