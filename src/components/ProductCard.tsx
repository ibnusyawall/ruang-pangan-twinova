"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Star,
  ShoppingCart,
  Heart,
  PackageCheck,
  X,
  MessageSquarePlus,
} from "lucide-react";
import { formatRupiah, formatDateID } from "@/lib/format";
import { useApp } from "./Providers";
import { StarRatingInput } from "./StarRatingInput";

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

interface ProductReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { id: string; name: string };
}

const QUALITY_TAGS = [
  "Segar Baru Panen",
  "Bersih & Mulus",
  "Kualitas Sesuai Deskripsi",
  "Kemasan Rapi & Aman",
  "Timbangan Pas",
];

export function ProductCard({
  product,
  isFavorited,
  onToggleFavorite,
}: {
  product: ProductCardData;
  isFavorited?: boolean;
  onToggleFavorite?: (productId: string) => void;
}) {
  const { user, addToCart, isFavorite, toggleFavorite, showToast } = useApp();
  const [adding, setAdding] = useState(false);

  const effectiveFavorited =
    isFavorited !== undefined ? isFavorited : isFavorite(product.id);
  const handleFavClick = () => {
    if (onToggleFavorite) {
      onToggleFavorite(product.id);
    } else {
      toggleFavorite(product.id);
    }
  };

  // Live rating state on card so submitting updates immediately
  const [liveRatingAvg, setLiveRatingAvg] = useState(product.ratingAvg);
  const [liveReviewCount, setLiveReviewCount] = useState(product.reviewCount);

  // Quality Review Modal state
  const reviewDialogRef = useRef<HTMLDialogElement>(null);
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [stars, setStars] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    "/images/fresh-harvest-crate.jpg";

  const handleAdd = async () => {
    setAdding(true);
    await addToCart(product.id, 1);
    setAdding(false);
  };

  const openReviewModal = async () => {
    reviewDialogRef.current?.showModal();
    setLoadingReviews(true);
    try {
      const res = await fetch(`/api/products/${product.id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setReviews(data.product?.reviews || []);
        if (data.product?.ratingAvg !== undefined) {
          setLiveRatingAvg(data.product.ratingAvg);
          setLiveReviewCount(data.product.reviewCount);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingReviews(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Silakan masuk terlebih dahulu untuk memberi penilaian.", "info");
      return;
    }

    const tagPrefix = selectedTags.length > 0 ? `[${selectedTags.join(", ")}] ` : "";
    const finalComment = `${tagPrefix}${comment.trim()}`.trim();

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: stars,
          comment: finalComment,
        }),
      });
      if (res.ok) {
        setComment("");
        setSelectedTags([]);
        showToast("Penilaian kualitas pangan berhasil disimpan!", "success");
        // Refresh reviews & updated average
        const prodRes = await fetch(`/api/products/${product.id}`, { cache: "no-store" });
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          setReviews(prodData.product?.reviews || []);
          setLiveRatingAvg(prodData.product?.ratingAvg ?? liveRatingAvg);
          setLiveReviewCount(prodData.product?.reviewCount ?? liveReviewCount + 1);
        }
      } else {
        const err = await res.json();
        showToast(err.error || "Gagal menyimpan penilaian.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const showOrganicBadge =
    product.isOrganic && product.category?.slug !== "organik";
  const showHydroponicBadge =
    product.isHydroponic && product.category?.slug !== "hidroponik";

  return (
    <>
      <article className="group bg-white rounded-2xl sm:rounded-3xl border border-[#E3E8E2] overflow-hidden shadow-[0_2px_10px_rgba(36,92,56,0.04)] hover:shadow-[0_10px_28px_rgba(36,92,56,0.10)] hover:border-[#245C38]/30 transition-all duration-200 flex flex-col">
        {/* Image */}
        <div className="relative aspect-square sm:aspect-[4/3] bg-[#EAF4E7] overflow-hidden">
          <Link href={`/produk/${product.id}`} className="block w-full h-full">
            <img
              src={primaryImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </Link>
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap gap-1">
            {product.category && (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/95 text-[#245C38] text-[10px] sm:text-[11px] font-semibold shadow-xs">
                {product.category.name}
              </span>
            )}
            {showOrganicBadge && (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[#245C38] text-white text-[10px] sm:text-[11px] font-semibold shadow-xs">
                Organik
              </span>
            )}
            {showHydroponicBadge && (
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-[#4CAF50] text-white text-[11px] font-semibold shadow-xs">
                Hidroponik
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleFavClick}
            aria-label={effectiveFavorited ? "Hapus dari favorit" : "Simpan ke favorit"}
            className={`absolute top-2 right-2 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-full shadow-sm transition-colors cursor-pointer ${
              effectiveFavorited
                ? "bg-red-500 text-white"
                : "bg-white/90 text-[#252A25] hover:bg-white"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${effectiveFavorited ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Content */}
        <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-gray-500">
              <span className="inline-flex items-center gap-0.5 sm:gap-1 truncate">
                <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#4CAF50] shrink-0" />
                <span className="truncate">{product.farmer.city}</span>
              </span>
              <button
                type="button"
                onClick={openReviewModal}
                title="Lihat ulasan & beri penilaian kualitas pangan"
                className="inline-flex items-center gap-0.5 sm:gap-1 text-[#252A25] font-semibold shrink-0 px-1.5 py-0.5 rounded-full hover:bg-[#EAF4E7] hover:text-[#245C38] transition-colors cursor-pointer"
              >
                <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F4C542] fill-[#F4C542]" />
                <span>{liveRatingAvg.toFixed(1)}</span>
                <span className="text-gray-400 hidden sm:inline">({liveReviewCount})</span>
              </button>
            </div>

            <h3 className="font-heading font-semibold text-xs sm:text-base text-[#252A25] line-clamp-2 sm:line-clamp-1 leading-snug">
              <Link href={`/produk/${product.id}`} className="hover:text-[#245C38] transition-colors">
                {product.name}
              </Link>
            </h3>

            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] sm:text-xs text-gray-500 truncate">
                {product.farmer.farmName}
              </p>
              <button
                type="button"
                onClick={openReviewModal}
                className="hidden sm:inline-flex text-[11px] font-semibold text-[#245C38] hover:underline items-center gap-1 shrink-0 cursor-pointer"
              >
                <MessageSquarePlus className="w-3 h-3" />
                <span>Nilai</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 sm:space-y-3 pt-2 border-t border-[#E3E8E2]/80">
            <div className="flex items-center justify-between gap-1.5">
              <div className="leading-none">
                <span className="font-heading font-bold text-sm sm:text-lg text-[#245C38]">
                  {formatRupiah(product.pricePerKg)}
                </span>
                <span className="text-[10px] sm:text-xs text-gray-500">/{product.unit}</span>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[#252A25]/70 bg-[#FFFDF5] px-2 py-1 rounded-full border border-[#E3E8E2]">
                <PackageCheck className="w-3 h-3 text-[#4CAF50]" />
                {product.stockKg} {product.unit}
              </span>
            </div>

            {/* Mobile: Compact App-Like Touch Button | Desktop: Detail + Add to Cart */}
            <div className="flex sm:grid sm:grid-cols-2 gap-1.5 sm:gap-2">
              <Link
                href={`/produk/${product.id}`}
                className="hidden sm:flex items-center justify-center py-2 px-3 rounded-full border border-[#E3E8E2] text-[#252A25] text-xs font-semibold hover:bg-[#EAF4E7] hover:border-[#245C38]/30 transition-colors"
              >
                Detail
              </Link>
              <button
                type="button"
                onClick={handleAdd}
                disabled={adding || product.stockKg <= 0}
                className="w-full py-2 px-3 rounded-full bg-[#245C38] text-white text-[11px] sm:text-xs font-semibold hover:bg-[#1b472b] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#F4C542]" />
                <span>{adding ? "..." : "Keranjang"}</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Native <dialog> Modal Penilaian Kualitas Pangan */}
      <dialog
        ref={reviewDialogRef}
        aria-labelledby={`review-title-${product.id}`}
        className="rounded-3xl border border-[#E0E0E0] p-0 w-full max-w-lg m-auto shadow-2xl bg-white text-[#263238]"
      >
        <div className="p-5 border-b border-[#E0E0E0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={primaryImage}
              alt={product.name}
              className="w-11 h-11 rounded-xl object-cover bg-[#E8F5E9] shrink-0"
            />
            <div className="min-w-0">
              <h3
                id={`review-title-${product.id}`}
                className="font-heading font-bold text-base text-[#263238] truncate"
              >
                {product.name}
              </h3>
              <p className="text-xs text-gray-500 truncate">
                {product.farmer.farmName} &bull; ★ {liveRatingAvg.toFixed(1)} ({liveReviewCount} ulasan)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => reviewDialogRef.current?.close()}
            aria-label="Tutup dialog penilaian"
            className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {user ? (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0]">
                <StarRatingInput
                  value={stars}
                  onChange={setStars}
                  label="Beri Bintang Kualitas Pangan"
                  sizeRem={2.1}
                />
              </div>

              {/* Quick Quality Tags */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#263238]">
                  Sorotan Kualitas <span className="font-normal text-gray-400">(Opsional)</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUALITY_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#2E7D32] text-white border-[#2E7D32]"
                            : "bg-white text-[#263238] border-[#E0E0E0] hover:bg-[#E8F5E9]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Quality Comment */}
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1.5">
                  Komentar Kualitas Produk Pangan{" "}
                  <span className="font-normal text-gray-400">(Opsional)</span>
                </label>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ceritakan kesegaran sayur/buah, kebersihan, atau pengemasan petani..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-xs sm:text-sm focus:border-[#2E7D32] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-xs sm:text-sm font-semibold hover:bg-[#256628] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Menyimpan Penilaian..." : "Kirim Penilaian Kualitas"}
              </button>
            </form>
          ) : (
            <div className="p-4 rounded-2xl bg-[#E8F5E9]/60 border border-[#4CAF50]/30 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#263238]">
                Masuk ke akun Anda untuk memberi bintang &amp; ulasan kualitas produk ini.
              </p>
              <Link
                href="/login"
                onClick={() => reviewDialogRef.current?.close()}
                className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628]"
              >
                Masuk Sekarang
              </Link>
            </div>
          )}

          {/* Recent Quality Reviews List */}
          <div className="space-y-3 pt-3 border-t border-[#E0E0E0]">
            <h4 className="font-heading font-semibold text-sm text-[#263238]">
              Ulasan Kualitas dari Pembeli ({reviews.length})
            </h4>
            {loadingReviews ? (
              <p className="text-xs text-gray-500">Memuat ulasan...</p>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-gray-500">
                Belum ada ulasan tertulis. Jadilah yang pertama menilai kualitas panen ini!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0]/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#263238]">{rev.user.name}</span>
                      <span className="text-[11px] text-gray-400">
                        {formatDateID(rev.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-[#FFB74D]">
                      {[...Array(rev.rating)].map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                      <span className="text-[11px] font-semibold text-[#263238] ml-1">
                        {rev.rating}/5
                      </span>
                    </div>
                    {rev.comment ? (
                      <p className="text-xs text-gray-700 leading-relaxed">{rev.comment}</p>
                    ) : (
                      <p className="text-[11px] italic text-gray-400">
                        Memberikan penilaian bintang kualitas pangan.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
