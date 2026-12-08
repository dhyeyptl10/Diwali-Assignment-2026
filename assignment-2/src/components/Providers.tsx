"use client";

import { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { useCartSync } from "@/hooks/useCartSync";

function CartSyncManager() {
  useCartSync();
  return null;
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
