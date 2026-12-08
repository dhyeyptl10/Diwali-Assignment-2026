import type { OrderStatus, UserRole } from "@/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const RETURN_WINDOW_DAYS = 7;

export const REASON_REQUIRED_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  label: string;
}

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"], label: "Confirm Order" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], label: "Reject Order" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], label: "Cancel Order" },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"], label: "Mark Shipped" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], label: "Reject Order" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], label: "Cancel Order" },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedRoles: ["ADMIN"], label: "Mark Delivered" },
  ],
  DELIVERED: [
    { to: "RETURN_REQUESTED", allowedRoles: ["USER"], label: "Request Return" },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"], label: "Approve Return" },
    { to: "RETURN_REJECTED", allowedRoles: ["ADMIN"], label: "Reject Return" },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isWithinReturnWindow(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = Date.now() - deliveredDate.getTime();
  return diffMs >= 0 && diffMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export function getAllowedNextStatuses(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] || [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt);
    }
    return true;
  });
}

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): { allowed: boolean; reason?: string } {
  if (TERMINAL_STATUSES.includes(from)) {
    return { allowed: false, reason: `Order is in terminal status ${from} and cannot be changed.` };
  }
  const rules = ORDER_TRANSITIONS[from] || [];
  const matching = rules.find((r) => r.to === to);
  if (!matching) {
    return { allowed: false, reason: `Invalid status transition from ${from} to ${to}.` };
  }
  if (!matching.allowedRoles.includes(role)) {
    return { allowed: false, reason: `Role ${role} is not allowed to transition order from ${from} to ${to}.` };
  }
  if (to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days from delivery has expired.`,
    };
  }
  return { allowed: true };
}
