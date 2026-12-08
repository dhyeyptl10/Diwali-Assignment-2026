"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { User, Package, Heart, Shield, LogOut, ChevronDown } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function NavbarUserMenu() {
  const { data: session, status } = useSession();
  const clearCart = useCartStore((s) => s.clearCart);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (status === "loading") {
    return <div className="w-24 h-8 bg-slate-100 rounded-lg animate-pulse" />;
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 hover:text-[#ff3f6c] border border-slate-200 rounded-md transition-colors"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="hidden sm:inline-block px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white bg-[#ff3f6c] hover:bg-[#e6335d] rounded-md transition-colors"
        >
          Sign Up
        </Link>
      </div>
    );
  }

  const handleLogout = async () => {
    setOpen(false);
    clearCart();
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 transition-colors"
      >
        <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
          {(session.user.name || "U").charAt(0).toUpperCase()}
        </span>
        <span className="hidden sm:inline max-w-[110px] truncate">{session.user.name}</span>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50">
          <div className="px-3.5 py-2 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-900 truncate">{session.user.name}</p>
            <p className="text-xs text-slate-500 truncate">{session.user.email}</p>
          </div>

          <Link
            href="/orders"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <Package className="w-4 h-4 text-slate-400" />
            My Orders
          </Link>
          <Link
            href="/wishlist"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <Heart className="w-4 h-4 text-slate-400" />
            Wishlist
          </Link>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <User className="w-4 h-4 text-slate-400" />
            Profile
          </Link>

          {session.user.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 border-t border-slate-100 mt-1 pt-2"
            >
              <Shield className="w-4 h-4" />
              Admin Panel
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-rose-600 hover:bg-rose-50 border-t border-slate-100 mt-1 pt-2 text-left"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
