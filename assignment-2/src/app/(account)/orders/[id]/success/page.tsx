import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import ClearCartOnSuccess from "@/components/orders/ClearCartOnSuccess";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;

  const order = await getOrderById(id, false);
  if (!order) notFound();

  const ownerId = typeof order.user === "string" ? order.user : order.user._id;
  if (ownerId !== user.id) notFound();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm max-w-2xl mx-auto">
      <ClearCartOnSuccess />

      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Order Placed Successfully!
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Thank you for shopping with NovaCart. Your order is waiting for confirmation.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between mb-6">
        <div>
          <span className="text-xs text-slate-500 block">Order Number</span>
          <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="space-y-3 mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Items</h2>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
          {order.items.map((item, i) => (
            <div key={i} className="p-3.5 flex justify-between text-sm">
              <span>
                {item.name} <span className="text-slate-400">({item.variant}) × {item.quantity}</span>
              </span>
              <span className="font-semibold text-slate-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm mb-6 flex justify-between">
        <div>
          <span className="text-xs text-slate-500 block">Shipping To</span>
          <span className="font-medium text-slate-900">
            {order.shippingAddress.fullName}, {order.shippingAddress.city}
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500 block">Total (COD)</span>
          <span className="font-bold text-slate-900">${order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="flex-1 text-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="flex-1 text-center px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
