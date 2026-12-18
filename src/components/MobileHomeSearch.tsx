"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function MobileHomeSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/produk?q=${encodeURIComponent(trimmed)}` : "/produk");
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center">
      <Search className="w-4 h-4 text-[#245C38] absolute left-4 pointer-events-none" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari sayuran, buah, dan kebutuhanmu..."
        aria-label="Cari produk pertanian"
        className="w-full pl-11 pr-20 py-3 rounded-2xl bg-white border border-[#E3E8E2] shadow-xs text-sm text-[#252A25] placeholder:text-gray-400 focus:border-[#245C38] outline-none"
      />
      <button
        type="submit"
        className="absolute right-1.5 px-4 py-2 rounded-xl bg-[#245C38] text-white text-xs font-semibold cursor-pointer"
      >
        Cari
      </button>
    </form>
  );
}
