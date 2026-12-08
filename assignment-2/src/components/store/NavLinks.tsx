"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/products", label: "ALL" },
  { href: "/categories/fashion", label: "FASHION" },
  { href: "/categories/electronics", label: "ELECTRONICS" },
  { href: "/categories/accessories", label: "ACCESSORIES" },
  { href: "/categories/home", label: "HOME & LIVING" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden md:flex items-center gap-1 lg:gap-2">
      {LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-2.5 py-6 text-xs font-bold tracking-wider transition-colors border-b-2 ${
              active
                ? "text-[#ff3f6c] border-[#ff3f6c]"
                : "text-slate-800 border-transparent hover:text-[#ff3f6c] hover:border-[#ff3f6c]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNavMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
        aria-label="Toggle menu"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[72px] bg-white border-b border-slate-200 shadow-lg p-4 flex flex-col gap-1 z-40">
          {LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-xs font-bold tracking-wider ${
                  active
                    ? "bg-rose-50 text-[#ff3f6c]"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
