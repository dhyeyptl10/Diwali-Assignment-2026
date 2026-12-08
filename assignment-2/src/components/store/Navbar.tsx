import Link from "next/link";
import CartBadgeLink from "./CartBadgeLink";
import NavbarUserMenu from "./NavbarUserMenu";
import NavbarSearch from "./NavbarSearch";
import { NavLinks, MobileNavMenu } from "./NavLinks";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <MobileNavMenu />
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src="/images/logo.svg"
              alt="NovaCart Logo"
              className="w-9 h-9 rounded-xl shadow-sm group-hover:scale-105 transition-transform"
            />
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Nova<span className="text-indigo-600">Cart</span>
            </span>
          </Link>
          <NavLinks />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <NavbarSearch />
          <CartBadgeLink />
          <NavbarUserMenu />
        </div>
      </div>
    </header>
  );
}
