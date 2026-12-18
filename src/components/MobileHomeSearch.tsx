"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, X } from "lucide-react";
import { useApp } from "./Providers";
import { formatRupiah } from "@/lib/format";

interface QuickItem {
  id: string;
  name: string;
  pricePerKg: number;
  unit: string;
  farmer: { city: string };
  images: { url: string; isPrimary: boolean }[];
}

export function MobileHomeSearch() {
  const router = useRouter();
  const { addToCart } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QuickItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const d = await res.json();
          setResults((d.products || []).slice(0, 4));
        }
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/produk?q=${encodeURIComponent(trimmed)}` : "/produk");
  };

  return (
    <div className="relative">
      <form
        onSubmit={handleSubmit}
        className="h-12 pl-4 pr-1.5 rounded-2xl bg-white border border-[#E3E8E2] focus-within:border-[#245C38] shadow-xs flex items-center gap-2.5"
      >
        <Search className="w-4 h-4 text-[#245C38] shrink-0" />
        <input
          id="main-product-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari sayuran, buah, dan kebutuhanmu..."
          aria-label="Cari produk pertanian"
          className="flex-1 min-w-0 bg-transparent text-sm text-[#252A25] placeholder:text-gray-400 outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            aria-label="Bersihkan pencarian"
            className="p-1 text-gray-400 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#245C38] text-white text-xs font-semibold cursor-pointer shrink-0"
        >
          Cari
        </button>
      </form>

      {query.trim().length > 0 && (
        <div className="mt-2 bg-white rounded-2xl border border-[#E3E8E2] shadow-xl overflow-hidden divide-y divide-[#E3E8E2]/60">
          {loading ? (
            <p className="p-3 text-xs text-gray-500 text-center">Mencari produk...</p>
          ) : results.length === 0 ? (
            <p className="p-3 text-xs text-gray-500 text-center">
              Tidak ditemukan produk untuk &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item) => {
              const img =
                item.images?.find((i) => i.isPrimary)?.url ||
                item.images?.[0]?.url ||
                "/images/fresh-harvest-crate.jpg";
              return (
                <div key={item.id} className="p-2.5 flex items-center justify-between gap-2">
                  <Link href={`/produk/${item.id}`} className="flex items-center gap-2.5 min-w-0 flex-1">
                    <img
                      src={img}
                      alt={item.name}
                      className="w-10 h-10 rounded-xl object-cover bg-[#EAF4E7] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-heading font-semibold text-xs text-[#252A25] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#245C38] font-bold">
                        {formatRupiah(item.pricePerKg)}/{item.unit} &bull;{" "}
                        <span className="font-normal text-gray-500">{item.farmer.city}</span>
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(item.id, 1)}
                    aria-label={`Tambah ${item.name}`}
                    className="w-8 h-8 rounded-full bg-[#EAF4E7] text-[#245C38] flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
