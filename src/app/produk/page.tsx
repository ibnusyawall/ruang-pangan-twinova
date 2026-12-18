"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  RotateCcw,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

const POPULAR_KEYWORDS = ["Sayuran", "Buah", "Organik", "Hidroponik", "Tomat", "Cabai", "Beras"];

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") || "semua";
  const urlQ = searchParams.get("q") || "";

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [inputQ, setInputQ] = useState(urlQ);
  const [q, setQ] = useState(urlQ);
  const [category, setCategory] = useState(urlCategory);
  const [city, setCity] = useState("semua");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("terlaris");

  // Sync when navigating from Navbar search or category links
  useEffect(() => {
    const nextQ = searchParams.get("q") || "";
    const nextCat = searchParams.get("category") || "semua";
    setInputQ(nextQ);
    setQ(nextQ);
    setCategory(nextCat);
  }, [searchParams]);

  // Live debounce as user types in catalog search box
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(inputQ.trim());
    }, 180);
    return () => clearTimeout(timer);
  }, [inputQ]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category && category !== "semua") params.set("category", category);
    if (city && city !== "semua") params.set("city", city);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);

    fetch(`/api/products?${params.toString()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active) setProducts(d.products || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, city, maxPrice, sort]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQ(inputQ.trim());
  };

  const resetAllFilters = () => {
    setInputQ("");
    setQ("");
    setCategory("semua");
    setCity("semua");
    setMaxPrice("");
    setSort("terlaris");
    router.replace("/produk");
  };

  const hasActiveFilter =
    Boolean(q) || category !== "semua" || city !== "semua" || Boolean(maxPrice);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5">
      <div>
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4CAF50]">
          Katalog Hasil Pertanian
        </span>
        <h1 className="font-heading font-bold text-xl sm:text-3xl text-[#252A25] mt-0.5">
          Belanja Produk Segar Petani Lokal
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Bebas pilih &amp; masukkan ke keranjang tanpa perlu login terlebih dahulu.
        </p>
      </div>

      {/* Horizontal Scroll Category Pills */}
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

      {/* Collision-Free Search & Filter Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3E8E2] p-4 sm:p-5 space-y-3.5 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input with Sibling Icon & Cari Button */}
          <form
            onSubmit={handleFormSubmit}
            className="md:col-span-5 h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2.5 transition-colors"
          >
            <Search className="w-4 h-4 text-[#245C38] shrink-0" />
            <input
              id="main-product-search"
              type="text"
              value={inputQ}
              onChange={(e) => setInputQ(e.target.value)}
              placeholder="Cari sayuran, buah, beras, organik..."
              aria-label="Cari komoditas pangan"
              className="flex-1 min-w-0 bg-transparent text-sm text-[#252A25] placeholder:text-gray-400 outline-none"
            />
            {inputQ && (
              <button
                type="button"
                onClick={() => {
                  setInputQ("");
                  setQ("");
                }}
                aria-label="Hapus kata kunci"
                className="p-1 text-gray-400 hover:text-[#252A25] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="px-3 py-1.5 -mr-1.5 rounded-lg bg-[#245C38] text-white text-xs font-semibold hover:bg-[#1b472b] transition-colors shrink-0 cursor-pointer"
            >
              Cari
            </button>
          </form>

          {/* Location Select (Sibling Icon — Never Overlaps!) */}
          <div className="md:col-span-3 h-11 pl-3.5 pr-1 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2 transition-colors">
            <MapPin className="w-4 h-4 text-[#245C38] shrink-0" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter Lokasi Petani"
              className="flex-1 min-w-0 h-full bg-transparent text-sm text-[#252A25] outline-none border-0"
            >
              <option value="semua">Semua Lokasi Petani</option>
              <option value="Bandung">Bandung Barat / Lembang</option>
              <option value="Batu">Kota Batu, Jawa Timur</option>
            </select>
          </div>

          {/* Max Price Select (Sibling Icon — Never Overlaps!) */}
          <div className="md:col-span-2 h-11 pl-3.5 pr-1 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2 transition-colors">
            <SlidersHorizontal className="w-4 h-4 text-[#245C38] shrink-0" />
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Filter Harga Maksimal"
              className="flex-1 min-w-0 h-full bg-transparent text-sm text-[#252A25] outline-none border-0"
            >
              <option value="">Semua Harga</option>
              <option value="15000">&le; Rp15.000/kg</option>
              <option value="25000">&le; Rp25.000/kg</option>
              <option value="45000">&le; Rp45.000/kg</option>
            </select>
          </div>

          {/* Sort Select */}
          <div className="md:col-span-2 h-11 pl-3.5 pr-1 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2 transition-colors">
            <ArrowUpDown className="w-4 h-4 text-[#245C38] shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Urutkan Produk"
              className="flex-1 min-w-0 h-full bg-transparent text-sm text-[#252A25] outline-none border-0"
            >
              <option value="terlaris">Terlaris</option>
              <option value="termurah">Termurah</option>
              <option value="termahal">Termahal</option>
              <option value="rating">Rating Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Popular Quick Search Chips + Active Result Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-gray-500 font-medium mr-1">Pencarian cepat:</span>
            {POPULAR_KEYWORDS.map((kw) => {
              const active = inputQ.toLowerCase() === kw.toLowerCase();
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    const next = active ? "" : kw;
                    setInputQ(next);
                    setQ(next);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#245C38] text-white"
                      : "bg-[#EAF4E7]/70 text-[#245C38] hover:bg-[#EAF4E7]"
                  }`}
                >
                  {kw}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>
              Menampilkan <strong className="text-[#252A25]">{products.length}</strong> produk
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-[#245C38] font-semibold hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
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
        <div className="bg-white rounded-3xl border border-[#E3E8E2] p-10 text-center space-y-3">
          <p className="font-heading font-semibold text-base text-[#252A25]">
            Tidak ditemukan produk untuk pencarian &ldquo;{q || category}&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-gray-500">
            Coba gunakan kata kunci lain atau reset filter pencarian Anda.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-5 py-2.5 rounded-full bg-[#245C38] text-white text-xs font-semibold hover:bg-[#1b472b] cursor-pointer"
          >
            Tampilkan Semua Produk
          </button>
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
