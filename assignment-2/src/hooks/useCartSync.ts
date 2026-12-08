"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

export function useCartSync() {
  const { status, data: session } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const clearCart = useCartStore((s) => s.clearCart);

  const syncedUserRef = useRef<string | null>(null);
  const prevStatusRef = useRef<string>("loading");

  // 1. Merge guest cart with DB cart immediately when user becomes authenticated
  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "authenticated" && session?.user?.id) {
      const userId = session.user.id;
      if (syncedUserRef.current !== userId) {
        syncedUserRef.current = userId;
        const guestItems = useCartStore.getState().items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        }));

        fetch("/api/cart?merge=true", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: guestItems }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.items) {
              setItems(data.items);
            }
          })
          .catch(() => {});
      }
    } else if (status === "unauthenticated") {
      if (prevStatusRef.current === "authenticated") {
        // User just logged out -> clear local cart (DB cart stays intact for next login)
        clearCart();
      }
      syncedUserRef.current = null;
    }

    prevStatusRef.current = status;
  }, [status, session?.user?.id, hasHydrated, setItems, clearCart]);

  // 2. While logged in, persist any cart changes back to the DB
  useEffect(() => {
    if (!hasHydrated) return;
    if (status !== "authenticated" || !session?.user?.id) return;
    if (syncedUserRef.current !== session.user.id) return;

    const timer = setTimeout(() => {
      const payload = items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [items, status, session?.user?.id, hasHydrated]);
}
