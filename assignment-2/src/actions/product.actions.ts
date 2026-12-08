"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { productSchema, type ProductInput } from "@/lib/validations/product";
import {
  createProduct,
  updateProduct,
  softDeleteProduct,
} from "@/lib/services/product.service";
import type { ActionResult } from "@/types";

function revalidateStorefront(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories", "layout");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
  }
}

export async function createProductAction(
  data: ProductInput
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = productSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdId = "";
  try {
    const created = await createProduct(parsed.data);
    createdId = created._id;
    revalidateStorefront(createdId);
  } catch {
    return { success: false, message: "Failed to create product." };
  }

  redirect("/admin/products");
}

export async function updateProductAction(
  id: string,
  data: ProductInput
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = productSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return { success: false, message: "Product not found." };
    }
    revalidateStorefront(id);
  } catch {
    return { success: false, message: "Failed to update product." };
  }

  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  try {
    const deleted = await softDeleteProduct(id);
    if (!deleted) {
      return { success: false, message: "Product not found." };
    }
    revalidateStorefront(id);
    return { success: true, message: "Product archived successfully." };
  } catch {
    return { success: false, message: "Failed to delete product." };
  }
}
