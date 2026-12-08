"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAllowedNextStatuses } from "@/lib/order-status";
import { updateUserOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus } from "@/types";

export default function UserOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}) {
  const router = useRouter();
  const allowed = getAllowedNextStatuses(currentStatus, "USER", deliveredAt);

  const [pendingTarget, setPendingTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (allowed.length === 0) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingTarget) return;
    setError(null);
    setLoading(true);

    const res = await updateUserOrderStatusAction(orderId, pendingTarget, reason);
    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setPendingTarget(null);
    setReason("");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {allowed.map((rule) => (
          <button
            key={rule.to}
            type="button"
            onClick={() => {
              setPendingTarget(rule.to);
              setError(null);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              rule.to === "CANCELLED"
                ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                : "bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100"
            }`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      {pendingTarget && (
        <form
          onSubmit={handleConfirm}
          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
        >
          <p className="text-sm font-semibold text-slate-900">
            {pendingTarget === "CANCELLED"
              ? "Confirm Order Cancellation"
              : "Confirm Return Request"}
          </p>
          {error && (
            <p role="alert" className="text-xs text-rose-600 font-medium">
              {error}
            </p>
          )}
          <div>
            <label htmlFor="order-action-reason" className="block text-xs font-semibold text-slate-700 mb-1">
              Reason (required)
            </label>
            <input
              id="order-action-reason"
              type="text"
              required
              minLength={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                pendingTarget === "CANCELLED"
                  ? "e.g., Ordered by mistake"
                  : "e.g., Item arrived damaged or wrong size"
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
            >
              {loading ? "Processing..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setPendingTarget(null)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100"
            >
              Keep Order
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
