import { connectToDatabase } from "@/lib/mongodb";
import Order, { IOrder } from "@/models/Order";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import {
  canTransition,
  REASON_REQUIRED_STATUSES,
  STOCK_RESTORE_STATUSES,
} from "@/lib/order-status";
import type { IOrderDTO, IShippingAddress, OrderStatus, UserRole } from "@/types";
import mongoose from "mongoose";

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= 100 ? 0 : 10;
}

export function serializeOrder(doc: IOrder | Record<string, unknown>): IOrderDTO {
  const obj = doc as unknown as Record<string, unknown>;
  const rawUser = obj.user;
  let serializedUser: IOrderDTO["user"] = "";
  if (rawUser && typeof rawUser === "object" && "_id" in (rawUser as Record<string, unknown>)) {
    const u = rawUser as Record<string, unknown>;
    serializedUser = {
      _id: String(u._id),
      name: String(u.name || "User"),
      email: String(u.email || ""),
    };
  } else {
    serializedUser = String(rawUser || "");
  }

  return {
    _id: String(obj._id),
    orderNumber: String(obj.orderNumber),
    user: serializedUser,
    items: Array.isArray(obj.items)
      ? obj.items.map((item: Record<string, unknown>) => ({
          product: String(item.product),
          name: String(item.name),
          image: String(item.image),
          price: Number(item.price),
          variant: String(item.variant),
          quantity: Number(item.quantity),
        }))
      : [],
    shippingAddress: obj.shippingAddress as IShippingAddress,
    subtotal: Number(obj.subtotal),
    shippingFee: Number(obj.shippingFee),
    total: Number(obj.total),
    paymentMethod: "COD",
    status: obj.status as OrderStatus,
    statusHistory: Array.isArray(obj.statusHistory)
      ? obj.statusHistory.map((h: Record<string, unknown>) => ({
          status: h.status as OrderStatus,
          changedBy: String(h.changedBy),
          role: h.role as UserRole,
          note: h.note ? String(h.note) : undefined,
          changedAt: h.changedAt ? new Date(h.changedAt as string).toISOString() : new Date().toISOString(),
        }))
      : [],
    deliveredAt: obj.deliveredAt ? new Date(obj.deliveredAt as string).toISOString() : undefined,
    createdAt: obj.createdAt ? new Date(obj.createdAt as string).toISOString() : new Date().toISOString(),
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt as string).toISOString() : new Date().toISOString(),
  };
}

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: IShippingAddress
): Promise<{ success: true; order: IOrderDTO } | { success: false; message: string; statusCode?: number }> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return { success: false, message: "Your cart is empty.", statusCode: 400 };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  let subtotal = 0;

  for (const item of cart.items) {
    const prod = productMap.get(item.product.toString());
    if (!prod || !prod.isActive) {
      return {
        success: false,
        message: "One or more products in your cart are no longer available.",
        statusCode: 409,
      };
    }
    if (prod.stock < item.quantity) {
      return {
        success: false,
        message: `Insufficient stock for "${prod.name}". Available: ${prod.stock}.`,
        statusCode: 409,
      };
    }
    subtotal += prod.price * item.quantity;
    orderItems.push({
      product: prod._id as mongoose.Types.ObjectId,
      name: prod.name,
      image: prod.images[0] || "/images/logo.svg",
      price: prod.price,
      variant: item.variant,
      quantity: item.quantity,
    });
  }

  // Atomically decrement stock for each item; rollback if any fails
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  for (const item of orderItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!updated) {
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
      }
      return {
        success: false,
        message: `Insufficient stock for "${item.name}". Please update your cart.`,
        statusCode: 409,
      };
    }
    decremented.push({ productId: item.product, quantity: item.quantity });
  }

  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const order = await Order.create({
    orderNumber,
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { items: [] });

  return { success: true, order: serializeOrder(order) };
}

export async function getUserOrders(userId: string, statusFilter?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  if (statusFilter === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (statusFilter === "delivered") {
    filter.status = "DELIVERED";
  } else if (statusFilter === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (statusFilter === "returns") {
    filter.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d));
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const { status = "PENDING", search = "", page = 1, limit = 15 } = params;

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    const UserModel = mongoose.models.User;
    let userIds: mongoose.Types.ObjectId[] = [];
    if (UserModel) {
      const matchedUsers = await UserModel.find({
        $or: [{ email: regex }, { name: regex }],
      })
        .select("_id")
        .lean();
      userIds = matchedUsers.map((u) => u._id as mongoose.Types.ObjectId);
    }
    filter.$or = [{ orderNumber: regex }, ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : [])];
  }

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d)),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getOrderById(orderId: string, populateUser = false): Promise<IOrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();
  const query = Order.findById(orderId);
  if (populateUser) {
    query.populate("user", "name email");
  }
  const doc = await query.lean();
  return doc ? serializeOrder(doc) : null;
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<
  | { success: true; order: IOrderDTO }
  | { success: false; message: string; statusCode: number }
> {
  const { orderId, targetStatus, actorId, actorRole, note } = params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { success: false, message: "Order not found.", statusCode: 404 };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId).lean();
  if (!order) {
    return { success: false, message: "Order not found.", statusCode: 404 };
  }

  if (actorRole === "USER" && order.user.toString() !== actorId) {
    return { success: false, message: "Forbidden: You do not own this order.", statusCode: 403 };
  }

  const check = canTransition(order.status, targetStatus, actorRole, order.deliveredAt);
  if (!check.allowed) {
    return { success: false, message: check.reason || "Invalid status transition.", statusCode: 409 };
  }

  if (REASON_REQUIRED_STATUSES.includes(targetStatus) && (!note || note.trim().length < 3)) {
    return {
      success: false,
      message: "Please provide a brief reason (at least 3 characters).",
      statusCode: 400,
    };
  }

  const updateFields: Record<string, unknown> = {
    status: targetStatus,
  };
  if (targetStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: targetStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: note?.trim() || undefined,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    return {
      success: false,
      message: "Order status was modified concurrently. Please refresh and try again.",
      statusCode: 409,
    };
  }

  // Restore stock if cancelled, rejected, or returned
  if (STOCK_RESTORE_STATUSES.includes(targetStatus)) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  // Record revenue ledger entry on DELIVERED (SALE) or RETURNED (REFUND)
  if (targetStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: order._id,
      type: "SALE",
      amount: order.total,
    });
  } else if (targetStatus === "RETURNED") {
    await RevenueEntry.create({
      order: order._id,
      type: "REFUND",
      amount: -Math.abs(order.total),
    });
  }

  return { success: true, order: serializeOrder(updated) };
}
