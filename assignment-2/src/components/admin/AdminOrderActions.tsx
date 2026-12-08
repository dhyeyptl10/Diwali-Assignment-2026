"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAllowedNextStatuses, REASON_REQUIRED_STATUSES } from "@/lib/order-status";
import { updateAdminOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus } from "@/types";

export default function AdminOrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const allowed = getAllowedNextStatuses(currentStatus, "ADMIN");

  const [pendingTarget, setPendingTarget] = useState<OrderStatus | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (allowed.length === 0) {
    return (
      <p className="text-xs text-slate-500 italic">
        No further status transitions available (terminal status).
      </p>
    );
  }

  const executeTransition = async (target: OrderStatus, reasonText?: string) => {
    setError(null);
    setLoading(true);
    const res = await updateAdminOrderStatusAction(orderId, target, reasonText);
    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setPendingTarget(null);
    setNote("");
    router.refresh();
  };

  const handleClick = (target: OrderStatus) => {
    setError(null);
    if (REASON_REQUIRED_STATUSES.includes(target)) {
      setPendingTarget(target);
    } else {
      executeTransition(target);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        {allowed.map((rule) => {
          const isDestructive =
            rule.to === "REJECTED" || rule.to === "CANCELLED" || rule.to === "RETURN_REJECTED";
          return (
            <button
              key={rule.to}
              type="button"
              disabled={loading}
              onClick={() => handleClick(rule.to)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
                isDestructive
                  ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                  : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {rule.label}
            </button>
          );
        })}
      </div>

      {pendingTarget && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeTransition(pendingTarget, note);
          }}
          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
        >
          <p className="text-sm font-semibold text-slate-900">
            Confirm transition to <span className="font-mono">{pendingTarget}</span>
          </p>
          <div>
            <label htmlFor="admin-status-note" className="block text-xs font-semibold text-slate-700 mb-1">
              Reason / Note (required)
            </label>
            <input
              id="admin-status-note"
              type="text"
              required
              minLength={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter reason for audit log..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setPendingTarget(null)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
