import Link from "next/link";
import { Package } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";

const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser("/orders");
  const sp = await searchParams;
  const statusTab = typeof sp.status === "string" ? sp.status : "all";

  const orders = await getUserOrders(user.id, statusTab);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500 mt-1">Track, cancel, or request returns for your orders</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-6">
        {TABS.map((t) => {
          const active = statusTab === t.key;
          return (
            <Link
              key={t.key}
              href={t.key === "all" ? "/orders" : `/orders?status=${t.key}`}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="py-12 text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500 mb-4">No orders found in this category.</p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="block p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {order.orderNumber}
                  </span>
                  <span className="text-xs text-slate-400 ml-3">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s) · Cash on Delivery
                </span>
                <span className="text-base font-bold text-slate-900">
                  ${order.total.toFixed(2)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
