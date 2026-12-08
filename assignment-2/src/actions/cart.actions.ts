"use server";

import { getCurrentUser } from "@/lib/auth-helpers";
import {
  mergeGuestCartWithUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/review";
import type { ActionResult, ICartItemDTO } from "@/types";

export async function syncCartOnLoginAction(
  guestItems: { productId: string; variant: string; quantity: number }[]
): Promise<ActionResult<ICartItemDTO[]>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = cartSyncSchema.safeParse({ items: guestItems });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart data." };
  }

  try {
    const merged = await mergeGuestCartWithUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart synced.", data: merged };
  } catch {
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveCartAction(
  items: { productId: string; variant: string; quantity: number }[]
): Promise<ActionResult<ICartItemDTO[]>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart data." };
  }

  try {
    const updated = await replaceUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart saved.", data: updated };
  } catch {
    return { success: false, message: "Failed to save cart." };
  }
}
