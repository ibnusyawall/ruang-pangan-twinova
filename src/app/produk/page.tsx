"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

function CatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "semua";

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState("semua");
  const [maxPrice, setMaxPrice] = useState("");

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
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
          Katalog Hasil Pertanian
        </span>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
          Jelajahi Produk Segar Petani Lokal
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Beli langsung tanpa login untuk melihat katalog, atau masuk untuk mulai berbelanja.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E0E0E0] p-4 sm:p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari sayur, buah, beras..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
          />
        </div>

        <div className="relative">
          <SlidersHorizontal className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter Kategori"
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
          >
            <option value="semua">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Filter Lokasi Petani"
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
          >
            <option value="semua">Semua Lokasi Petani</option>
            <option value="Bandung">Bandung Barat / Lembang</option>
            <option value="Batu">Kota Batu, Jawa Timur</option>
          </select>
        </div>

        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          aria-label="Filter Harga Maksimal"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
        >
          <option value="">Semua Rentang Harga</option>
          <option value="15000">Maksimal Rp15.000/kg</option>
          <option value="25000">Maksimal Rp25.000/kg</option>
          <option value="45000">Maksimal Rp45.000/kg</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-12 text-center">
          <p className="font-heading font-semibold text-base text-[#263238]">
            Produk tidak ditemukan
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Coba ubah kata kunci pencarian atau reset filter kategori.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />
      <Suspense fallback={<div className="flex-1 p-10 text-center text-sm">Memuat katalog...</div>}>
        <CatalogContent />
      </Suspense>
      <Footer />
    </div>
  );
}
