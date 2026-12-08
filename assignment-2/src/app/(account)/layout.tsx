import { ReactNode } from "react";
import Link from "next/link";
import { Package, Heart, User } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import Navbar from "@/components/store/Navbar";
import Footer from "@/components/store/Footer";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await requireUser("/orders");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <aside className="w-full md:w-60 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="px-3 py-2 border-b border-slate-100 mb-3">
              <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <nav className="space-y-1 text-sm">
              <Link
                href="/orders"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-medium"
              >
                <Package className="w-4 h-4" />
                My Orders
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-medium"
              >
                <Heart className="w-4 h-4" />
                Wishlist
              </Link>
              <Link
                href="/account"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-medium"
              >
                <User className="w-4 h-4" />
                Profile
              </Link>
            </nav>
          </aside>

          <div className="flex-1 min-w-0 w-full">{children}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
