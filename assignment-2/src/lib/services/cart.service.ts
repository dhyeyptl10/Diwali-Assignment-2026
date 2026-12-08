import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import type { ICartItemDTO } from "@/types";
import mongoose from "mongoose";

export async function getUserCartItems(userId: string): Promise<ICartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const result: ICartItemDTO[] = [];

  for (const item of cart.items) {
    const prod = productMap.get(item.product.toString());
    if (!prod || prod.stock <= 0) continue;
    const qty = Math.min(item.quantity, prod.stock);
    if (qty < 1) continue;
    result.push({
      productId: prod._id.toString(),
      name: prod.name,
      price: prod.price,
      image: prod.images[0] || "/images/logo.svg",
      variant: item.variant,
      quantity: qty,
      stock: prod.stock,
    });
  }

  return result;
}

export async function replaceUserCart(
  userId: string,
  incomingItems: { productId: string; variant: string; quantity: number }[]
): Promise<ICartItemDTO[]> {
  await connectToDatabase();

  const validIds = incomingItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const deduped = new Map<string, { product: mongoose.Types.ObjectId; variant: string; quantity: number }>();

  for (const item of incomingItems) {
    const prod = productMap.get(item.productId);
    if (!prod || prod.stock <= 0) continue;
    const key = `${item.productId}::${item.variant}`;
    const existing = deduped.get(key);
    const nextQty = Math.min(
      (existing ? existing.quantity : 0) + Math.max(1, item.quantity),
      prod.stock
    );
    deduped.set(key, {
      product: new mongoose.Types.ObjectId(item.productId),
      variant: item.variant,
      quantity: nextQty,
    });
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { user: new mongoose.Types.ObjectId(userId), items: Array.from(deduped.values()) },
    { upsert: true, new: true }
  );

  return getUserCartItems(userId);
}

export async function mergeGuestCartWithUserCart(
  userId: string,
  guestItems: { productId: string; variant: string; quantity: number }[]
): Promise<ICartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const combined: { productId: string; variant: string; quantity: number }[] = [];

  if (existingCart) {
    for (const item of existingCart.items) {
      combined.push({
        productId: item.product.toString(),
        variant: item.variant,
        quantity: item.quantity,
      });
    }
  }

  for (const item of guestItems) {
    combined.push({
      productId: item.productId,
      variant: item.variant,
      quantity: item.quantity,
    });
  }

  return replaceUserCart(userId, combined);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { items: [] });
}
