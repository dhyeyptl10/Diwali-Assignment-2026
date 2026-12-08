"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ICartItemDTO } from "@/types";

interface CartState {
  items: ICartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (item: ICartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string, maxStock?: number) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: ICartItemDTO[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (newItem) => {
        const current = get().items;
        const maxStock = newItem.stock ?? 999;
        const existingIndex = current.findIndex(
          (i) => i.productId === newItem.productId && i.variant === newItem.variant
        );

        if (existingIndex > -1) {
          const updated = [...current];
          const existing = updated[existingIndex];
          const nextQty = Math.min(existing.quantity + newItem.quantity, maxStock);
          updated[existingIndex] = { ...existing, quantity: Math.max(1, nextQty), stock: maxStock };
          set({ items: updated });
        } else {
          const safeQty = Math.max(1, Math.min(newItem.quantity, maxStock));
          set({ items: [...current, { ...newItem, quantity: safeQty }] });
        }
      },

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),

      increaseQuantity: (productId, variant, maxStock) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId || i.variant !== variant) return i;
            const limit = maxStock ?? i.stock ?? 999;
            return { ...i, quantity: Math.min(i.quantity + 1, limit) };
          }),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId || i.variant !== variant) return i;
            return { ...i, quantity: Math.max(1, i.quantity - 1) };
          }),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "novacart-cart",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
