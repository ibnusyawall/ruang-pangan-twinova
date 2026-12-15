"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Star, ShoppingCart, Heart, PackageCheck } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { useApp } from "./Providers";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  pricePerKg: number;
  wholesalePrice?: number | null;
  minWholesaleKg?: number;
  stockKg: number;
  unit: string;
  ratingAvg: number;
  reviewCount: number;
  isOrganic?: boolean;
  isHydroponic?: boolean;
  category?: { name: string; slug: string };
  farmer: {
    id: string;
    farmName: string;
    location: string;
    city: string;
  };
  images: { url: string; isPrimary: boolean }[];
}

export function ProductCard({
  product,
  isFavorited = false,
  onToggleFavorite,
}: {
  product: ProductCardData;
  isFavorited?: boolean;
  onToggleFavorite?: (productId: string) => void;
}) {
  const { addToCart } = useApp();
  const [adding, setAdding] = useState(false);

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    "/images/fresh-harvest-crate.jpg";

  const handleAdd = async () => {
    setAdding(true);
    await addToCart(product.id, 1);
    setAdding(false);
  };

  return (
    <article className="group bg-white rounded-2xl border border-[#E0E0E0] overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-[#E8F5E9] overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.category && (
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#2E7D32] text-[11px] font-semibold shadow-xs">
              {product.category.name}
            </span>
          )}
          {product.isOrganic && (
            <span className="px-2.5 py-1 rounded-full bg-[#2E7D32] text-white text-[11px] font-semibold shadow-xs">
              Organik
            </span>
          )}
          {product.isHydroponic && (
            <span className="px-2.5 py-1 rounded-full bg-[#4CAF50] text-white text-[11px] font-semibold shadow-xs">
              Hidroponik
            </span>
          )}
        </div>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            aria-label={isFavorited ? "Hapus dari favorit" : "Simpan ke favorit"}
            className={`absolute top-3 right-3 p-2 rounded-full shadow-sm transition-colors cursor-pointer ${
              isFavorited
                ? "bg-red-500 text-white"
                : "bg-white/90 text-[#263238] hover:bg-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#4CAF50] shrink-0" />
              <span className="truncate">{product.farmer.city}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#263238] font-medium shrink-0">
              <Star className="w-3.5 h-3.5 text-[#FFB74D] fill-[#FFB74D]" />
              {product.ratingAvg.toFixed(1)}
              <span className="text-gray-400">({product.reviewCount})</span>
            </span>
          </div>

          <h3 className="font-heading font-semibold text-base text-[#263238] line-clamp-1">
            <Link href={`/produk/${product.id}`} className="hover:text-[#2E7D32] transition-colors">
              {product.name}
            </Link>
          </h3>

          <p className="text-xs text-gray-500 truncate">{product.farmer.farmName}</p>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#E0E0E0]/60">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="font-heading font-bold text-lg text-[#2E7D32]">
                {formatRupiah(product.pricePerKg)}
              </span>
              <span className="text-xs text-gray-500">/{product.unit}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#263238]/70 bg-[#FAFAFA] px-2 py-1 rounded-lg border border-[#E0E0E0]">
              <PackageCheck className="w-3.5 h-3.5 text-[#4CAF50]" />
              Stok {product.stockKg} {product.unit}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/produk/${product.id}`}
              className="py-2 px-3 rounded-xl border border-[#E0E0E0] text-[#263238] text-xs font-semibold text-center hover:bg-[#FAFAFA] transition-colors"
            >
              Lihat Detail
            </Link>
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || product.stockKg <= 0}
              className="py-2 px-3 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{adding ? "..." : "Keranjang"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
