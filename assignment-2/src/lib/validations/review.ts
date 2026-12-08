import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1000, "Review comment cannot exceed 1000 characters"),
});

export const cartSyncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().trim().min(1),
      variant: z.string().trim().min(1),
      quantity: z.coerce.number().int().min(1),
    })
  ),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
