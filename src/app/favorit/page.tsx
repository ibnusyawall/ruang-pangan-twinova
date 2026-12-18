"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { useApp } from "@/components/Providers";

export default function PublicWishlistPage() {
  const { favoriteIds } = useApp();
  const [allProducts, setAllProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setAllProducts(d.products || []))
      .finally(() => setLoading(false));
  }, []);

  const favoritedProducts = allProducts.filter((p) => favoriteIds.includes(p.id));

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#252A25]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        <div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#245C38] hover:underline mb-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Katalog Belanja</span>
          </Link>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#252A25]">
            Wishlist &amp; Produk Favorit ({favoritedProducts.length})
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Simpan komoditas segar langganan Anda untuk dipesan kapan saja.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-[#EAF4E7]/60 animate-pulse" />
            ))}
          </div>
        ) : favoritedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E3E8E2] p-10 sm:p-14 text-center space-y-4 shadow-2xs">
            <span className="w-16 h-16 rounded-2xl bg-[#EAF4E7] text-[#245C38] flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </span>
            <div className="max-w-md mx-auto space-y-1">
              <h2 className="font-heading font-bold text-xl text-[#252A25]">
                Belum Ada Produk Favorit
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Ketuk ikon hati di sudut kanan atas kartu produk mana saja untuk menyimpannya di
                halaman ini.
              </p>
            </div>
            <Link
              href="/produk"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#245C38] text-white text-xs sm:text-sm font-semibold hover:bg-[#1b472b]"
            >
              <span>Jelajahi Produk Segar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {favoritedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
