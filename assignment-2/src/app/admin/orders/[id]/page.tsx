import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, User, Clock } from "lucide-react";
import { getOrderById } from "@/lib/services/order.service";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import AdminOrderActions from "@/components/admin/AdminOrderActions";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id, true);
  if (!order) notFound();

  const cust =
    typeof order.user === "string"
      ? { name: "Customer", email: "" }
      : order.user;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Orders
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 font-mono">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="mb-6 pb-6 border-b border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Update Order Status
          </h2>
          <AdminOrderActions orderId={order._id} currentStatus={order.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              Customer
            </div>
            <p className="text-sm font-semibold text-slate-900">{cust.name}</p>
            <p className="text-xs text-slate-600 mt-0.5">{cust.email}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              Shipping Address
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {order.shippingAddress.fullName} ({order.shippingAddress.phone})
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
              {order.shippingAddress.state} {order.shippingAddress.pincode}
            </p>
          </div>
        </div>

        <h2 className="text-sm font-bold text-slate-900 mb-3">Items</h2>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl mb-6">
          {order.items.map((item, i) => (
            <div key={i} className="p-4 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} × {item.quantity} @ ${item.price.toFixed(2)}
                </p>
              </div>
              <span className="font-bold text-slate-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <div className="w-64 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>${order.shippingFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total (COD)</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
          <Clock className="w-4 h-4 text-indigo-600" />
          Status History
        </div>
        <div className="space-y-4">
          {[...order.statusHistory].reverse().map((h, idx) => (
            <div key={idx} className="flex items-start gap-3 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
              <OrderStatusBadge status={h.status} />
              <div>
                <div className="text-xs text-slate-500">
                  <strong className="text-slate-700">{h.role}</strong> ·{" "}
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
