"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { checkoutSchema, orderStatusUpdateSchema, type CheckoutInput } from "@/lib/validations/order";
import { placeOrderFromCart, transitionOrderStatus } from "@/lib/services/order.service";
import type { ActionResult, OrderStatus } from "@/types";

export async function placeOrderAction(
  data: CheckoutInput
): Promise<ActionResult<{ orderId: string }>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping address details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let orderId = "";
  try {
    const res = await placeOrderFromCart(user.id, parsed.data);
    if (!res.success) {
      return { success: false, message: res.message };
    }
    orderId = res.order._id;
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/products");
  } catch {
    return { success: false, message: "Failed to place order. Please try again." };
  }

  redirect(`/orders/${orderId}/success`);
}

export async function updateUserOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  note: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status: targetStatus, note });
  if (!parsed.success) {
    return { success: false, message: "Invalid status update payload." };
  }

  try {
    const res = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });
    if (!res.success) {
      return { success: false, message: res.message };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/products");
    return { success: true, message: "Order updated successfully." };
  } catch {
    return { success: false, message: "Failed to update order status." };
  }
}

export async function updateAdminOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  note?: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status: targetStatus, note });
  if (!parsed.success) {
    return { success: false, message: "Invalid status update payload." };
  }

  try {
    const res = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });
    if (!res.success) {
      return { success: false, message: res.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    return { success: true, message: `Order marked as ${targetStatus}.` };
  } catch {
    return { success: false, message: "Failed to update order status." };
  }
}
