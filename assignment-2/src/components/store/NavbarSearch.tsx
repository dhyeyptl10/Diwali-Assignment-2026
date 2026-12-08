"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export default function NavbarSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <form onSubmit={handleSubmit} className="hidden lg:flex items-center relative flex-1 max-w-md">
      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for products, brands and more"
        aria-label="Search store"
        className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-100 border border-transparent rounded-md text-slate-800 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:border-slate-300 transition-all"
      />
    </form>
  );
}
