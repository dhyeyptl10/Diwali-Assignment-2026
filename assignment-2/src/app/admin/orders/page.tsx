import Link from "next/link";
import { getAdminOrders } from "@/lib/services/order.service";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "PENDING";
  const search = typeof sp.search === "string" ? sp.search : "";
  const page = typeof sp.page === "string" ? Number(sp.page) || 1 : 1;

  const data = await getAdminOrders({ status, search, page, limit: 15 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review, confirm, ship, deliver, and process return requests
          </p>
        </div>

        <form action="/admin/orders" method="GET" className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search order # or email..."
            className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 w-60"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = status === t.key;
          return (
            <Link
              key={t.key}
              href={`/admin/orders?status=${t.key}${search ? `&search=${encodeURIComponent(search)}` : ""}`}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                active
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {data.orders.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No orders found for this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {data.orders.map((order) => {
                  const cust =
                    typeof order.user === "string"
                      ? { name: "Customer", email: "" }
                      : order.user;
                  return (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">{cust.name}</div>
                        <div className="text-xs text-slate-500">{cust.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: data.totalPages }).map((_, i) => {
            const p = i + 1;
            return (
              <Link
                key={p}
                href={`/admin/orders?status=${status}&page=${p}${search ? `&search=${encodeURIComponent(search)}` : ""}`}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                  p === data.page
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
