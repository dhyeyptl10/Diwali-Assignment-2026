import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, DollarSign, Package, ShoppingCart, Users } from "lucide-react";
import { getAdminStats } from "@/lib/services/stats.service";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function AdminStatsContent() {
  const stats = await getAdminStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total, color: "text-slate-900", href: "/admin/orders?status=ALL" },
    { label: "Pending Orders", value: stats.orders.pending, color: "text-amber-600", href: "/admin/orders?status=PENDING" },
    { label: "Confirmed / Shipped", value: stats.orders.inProgress, color: "text-indigo-600", href: "/admin/orders?status=CONFIRMED" },
    { label: "Delivered Orders", value: stats.orders.delivered, color: "text-emerald-600", href: "/admin/orders?status=DELIVERED" },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected, color: "text-rose-600", href: "/admin/orders?status=CANCELLED" },
    { label: "Return Requests", value: stats.orders.returnRequests, color: "text-orange-600", href: "/admin/orders?status=RETURN_REQUESTED" },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week's Revenue", value: stats.revenue.thisWeek },
    { label: "Last Week's Revenue", value: stats.revenue.lastWeek },
    { label: "Total Net Revenue", value: stats.revenue.total },
  ];

  return (
    <div className="space-y-8">
      {/* Order Statistics */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-indigo-600" />
          Order Statistics
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {orderCards.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-indigo-300 shadow-sm transition-all"
            >
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className={`text-2xl font-bold mt-1.5 tabular-nums ${c.color}`}>{c.value}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Revenue Ledger Cards */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-600" />
          Revenue Ledger (Delivered Sales − Refunds)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {revenueCards.map((r) => (
            <div
              key={r.label}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500">{r.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                ${r.value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Catalog & Customer Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Active Products</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalProducts}</p>
          </div>
          <Link
            href="/admin/products"
            className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"
          >
            <Package className="w-5 h-5" />
          </Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Registered Customers</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalCustomers}</p>
          </div>
          <Link
            href="/admin/users"
            className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"
          >
            <Users className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Recent Orders</h3>
            <Link href="/admin/orders?status=ALL" className="text-xs font-semibold text-indigo-600">
              View All →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">No orders yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentOrders.map((o) => {
                const customerName =
                  typeof o.user === "string" ? "Customer" : o.user.name;
                return (
                  <Link
                    key={o._id}
                    href={`/admin/orders/${o._id}`}
                    className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {o.orderNumber}
                      </div>
                      <div className="text-xs text-slate-500">{customerName}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-900">
                        ${o.total.toFixed(2)}
                      </span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Low-Stock Products (≤ 5)
            </h3>
            <Link href="/admin/products" className="text-xs font-semibold text-indigo-600">
              Manage →
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">
              All products are well stocked.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.lowStockProducts.map((p) => (
                <Link
                  key={p._id}
                  href={`/admin/products/${p._id}/edit`}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500 capitalize">{p.category}</div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      p.stock === 0
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {p.stock} left
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time store statistics and Cash on Delivery revenue ledger
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse" />
        }
      >
        <AdminStatsContent />
      </Suspense>
    </div>
  );
}
