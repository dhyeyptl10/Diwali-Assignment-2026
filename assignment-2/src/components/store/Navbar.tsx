import Link from "next/link";
import { Heart } from "lucide-react";
import CartBadgeLink from "./CartBadgeLink";
import NavbarUserMenu from "./NavbarUserMenu";
import NavbarSearch from "./NavbarSearch";
import { NavLinks, MobileNavMenu } from "./NavLinks";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
      <div className="bg-slate-900 text-white text-[11px] font-semibold tracking-wider text-center py-1.5 px-4">
        END OF SEASON SALE · FLAT 20% OFF ON TOP PICKS · FREE SHIPPING ABOVE $100 · CASH ON DELIVERY
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 lg:gap-8">
          <MobileNavMenu />
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src="/images/logo.svg"
              alt="NovaCart Logo"
              className="w-9 h-9 rounded-lg group-hover:scale-105 transition-transform"
            />
            <div className="leading-none">
              <span className="text-lg font-black tracking-tight text-slate-900">
                NOVA<span className="text-[#ff3f6c]">CART</span>
              </span>
              <span className="block text-[9px] font-bold tracking-[0.2em] text-slate-400">
                STYLE & TECH
              </span>
            </div>
          </Link>
          <NavLinks />
        </div>

        <NavbarSearch />

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <NavbarUserMenu />
          <Link
            href="/wishlist"
            className="hidden sm:flex flex-col items-center justify-center px-1.5 py-1 text-slate-700 hover:text-[#ff3f6c] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            <span className="text-[10px] font-bold tracking-wide mt-0.5">Wishlist</span>
          </Link>
          <CartBadgeLink />
        </div>
      </div>
    </header>
  );
}
