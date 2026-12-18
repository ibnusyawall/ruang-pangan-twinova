"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, MapPin, SlidersHorizontal } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

function CatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "semua";
  const initialQ = searchParams.get("q") || "";

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState("semua");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "semua");
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category && category !== "semua") params.set("category", category);
    if (city && city !== "semua") params.set("city", city);
    if (maxPrice) params.set("maxPrice", maxPrice);

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, [q, category, city, maxPrice]);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div>
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4CAF50]">
          Katalog Hasil Pertanian
        </span>
        <h1 className="font-heading font-bold text-xl sm:text-3xl text-[#252A25] mt-0.5">
          Belanja Produk Segar Petani Lokal
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Temukan sayuran organik, buah segar, dan bahan pokok langsung dari kebun.
        </p>
      </div>

      {/* Horizontal Scroll Category Pills (Mobile App-Like + Desktop Quick Filter) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => setCategory("semua")}
          className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            category === "semua"
              ? "bg-[#245C38] text-white shadow-xs"
              : "bg-white border border-[#E3E8E2] text-[#252A25] hover:bg-[#EAF4E7]"
          }`}
        >
          Semua Produk
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.slug)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              category === c.slug
                ? "bg-[#245C38] text-white shadow-xs"
                : "bg-white border border-[#E3E8E2] text-[#252A25] hover:bg-[#EAF4E7]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3E8E2] p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#245C38] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari sayuran, buah, dan kebutuhanmu..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] focus:bg-white outline-none"
          />
        </div>

        <div className="relative">
          <MapPin className="w-4 h-4 text-[#245C38] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Filter Lokasi Petani"
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] outline-none"
          >
            <option value="semua">Semua Lokasi Petani</option>
            <option value="Bandung">Bandung Barat / Lembang</option>
            <option value="Batu">Kota Batu, Jawa Timur</option>
          </select>
        </div>

        <div className="relative">
          <SlidersHorizontal className="w-4 h-4 text-[#245C38] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Filter Harga Maksimal"
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] outline-none"
          >
            <option value="">Semua Rentang Harga</option>
            <option value="15000">Maksimal Rp15.000/kg</option>
            <option value="25000">Maksimal Rp25.000/kg</option>
            <option value="45000">Maksimal Rp45.000/kg</option>
          </select>
        </div>
      </div>

      {/* Responsive Product Grid: 2 Columns on Mobile | 3 on Tablet | 4 on Desktop */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-64 sm:h-80 rounded-2xl bg-[#EAF4E7]/60 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E3E8E2] p-10 text-center space-y-2">
          <p className="font-heading font-semibold text-base text-[#252A25]">
            Produk tidak ditemukan
          </p>
          <p className="text-xs sm:text-sm text-gray-500">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5]">
      <Navbar />
      <Suspense fallback={<div className="flex-1 p-10 text-center text-sm">Memuat katalog...</div>}>
        <CatalogContent />
      </Suspense>
      <Footer />
    </div>
  );
}
