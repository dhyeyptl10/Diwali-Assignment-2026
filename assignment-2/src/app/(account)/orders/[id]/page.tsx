import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Clock } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import UserOrderActions from "@/components/orders/UserOrderActions";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;

  const order = await getOrderById(id, false);
  if (!order) notFound();

  const ownerId = typeof order.user === "string" ? order.user : order.user._id;
  if (ownerId !== user.id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to My Orders
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 font-mono">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Placed on {new Date(order.createdAt).toLocaleString()} · Cash on Delivery
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <UserOrderActions
          orderId={order._id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
        />

        {/* Items */}
        <div className="mt-6">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Order Items</h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {order.items.map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image || "/images/logo.svg"}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.product}`}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {item.variant} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-slate-900 shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Address & Totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              Shipping Address
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {order.shippingAddress.addressLine}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-xs text-slate-500 mt-1">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Fee</span>
              <span className="font-semibold text-slate-900">
                {order.shippingFee === 0 ? "Free" : `$${order.shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-5">
          <Clock className="w-4 h-4 text-indigo-600" />
          Status Timeline
        </div>
        <div className="space-y-4">
          {[...order.statusHistory].reverse().map((h, idx) => (
            <div key={idx} className="flex items-start gap-3 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
              <OrderStatusBadge status={h.status} />
              <div className="flex-1">
                <div className="text-xs text-slate-500">
                  Updated by <strong className="text-slate-700">{h.role}</strong> on{" "}
                  {new Date(h.changedAt).toLocaleString()}
                </div>
                {h.note && <p className="text-sm text-slate-700 mt-1">{h.note}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
