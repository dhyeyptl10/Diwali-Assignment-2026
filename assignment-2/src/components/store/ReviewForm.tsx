"use client";

import { useActionState, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { submitReviewAction, deleteReviewAction } from "@/actions/review.actions";
import type { ActionResult, IReviewDTO } from "@/types";

export function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: IReviewDTO | null;
}) {
  const boundAction = submitReviewAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    boundAction,
    null
  );
  const [rating, setRating] = useState<number>(existingReview?.rating || 5);
  const [comment, setComment] = useState<string>(existingReview?.comment || "");

  return (
    <form action={formAction} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
      <h3 className="text-sm font-bold text-slate-900">
        {existingReview ? "Edit Your Review" : "Write a Verified Buyer Review"}
      </h3>

      {state?.message && (
        <div
          role="alert"
          className={`p-3 rounded-xl text-xs font-medium ${
            state.success
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="review-rating" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Rating
        </label>
        <input type="hidden" name="rating" value={rating} />
        <div className="flex items-center gap-1" id="review-rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-1"
            >
              <Star
                className={`w-6 h-6 ${
                  star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
        {state?.fieldErrors?.rating && (
          <p role="alert" className="text-xs text-rose-600 mt-1">
            {state.fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="review-comment" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Your Review
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby={state?.fieldErrors?.comment ? "review-comment-error" : undefined}
          placeholder="Share your experience with this product..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          required
        />
        {state?.fieldErrors?.comment && (
          <p id="review-comment-error" role="alert" className="text-xs text-rose-600 mt-1">
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
      >
        {isPending ? "Saving..." : existingReview ? "Update Review" : "Submit Review"}
      </button>
    </form>
  );
}

export function DeleteOwnReviewButton({
  reviewId,
  productId,
}: {
  reviewId: string;
  productId: string;
}) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await deleteReviewAction(reviewId, productId);
    setDeleting(false);
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      aria-label="Delete my review"
      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 disabled:opacity-50"
    >
      <Trash2 className="w-3.5 h-3.5" />
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}
