"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Star,
  ShoppingCart,
  Calendar,
  PackageCheck,
  ShieldCheck,
  MessageCircle,
  ArrowLeft,
  Heart,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StarRatingInput } from "@/components/StarRatingInput";
import { useApp } from "@/components/Providers";
import { formatRupiah, formatDateID } from "@/lib/format";

interface ProductDetail {
  id: string;
  name: string;
  description: string;
  pricePerKg: number;
  wholesalePrice?: number | null;
  minWholesaleKg: number;
  stockKg: number;
  unit: string;
  harvestDate: string;
  isOrganic: boolean;
  isHydroponic: boolean;
  ratingAvg: number;
  reviewCount: number;
  category: { name: string; slug: string };
  farmer: {
    id: string;
    userId: string;
    farmName: string;
    location: string;
    city: string;
    bio?: string | null;
    isVerifiedFarmer: boolean;
    ratingAvg: number;
    user: { id: string; name: string };
  };
  images: { url: string; isPrimary: boolean }[];
  reviews: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    user: { id: string; name: string };
  }[];
}

const QUALITY_TAGS = [
  "Segar Baru Panen",
  "Bersih & Mulus",
  "Kualitas Sesuai Deskripsi",
  "Kemasan Rapi & Aman",
  "Timbangan Pas",
];

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, addToCart, isFavorite, toggleFavorite, showToast } = useApp();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const loadProduct = async () => {
    setLoading(true);
    const res = await fetch(`/api/products/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProduct(data.product);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Silakan masuk untuk menulis ulasan.", "info");
      return;
    }
    const tagPrefix = selectedTags.length > 0 ? `[${selectedTags.join(", ")}] ` : "";
    const finalComment = `${tagPrefix}${comment.trim()}`.trim();

    setSubmittingReview(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id, rating, comment: finalComment }),
    });
    setSubmittingReview(false);
    if (res.ok) {
      setComment("");
      setSelectedTags([]);
      showToast("Terima kasih atas ulasan Anda!", "success");
      await loadProduct();
    } else {
      showToast("Gagal mengirim ulasan.", "error");
    }
  };

  const handleToggleFavorite = async () => {
    await toggleFavorite(id);
  };

  const handleBuyNow = async () => {
    if (!product) return;
    const res = await addToCart(product.id, qty);
    if (res.ok) {
      router.push("/keranjang");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-12">
          <div className="h-96 rounded-3xl bg-gray-200 animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-heading font-bold text-2xl">Produk Tidak Ditemukan</h1>
          <Link href="/produk" className="text-[#2E7D32] font-semibold hover:underline">
            Kembali ke Katalog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const primaryImage =
    product.images?.find((i) => i.isPrimary)?.url ||
    product.images?.[0]?.url ||
    "/images/fresh-harvest-crate.jpg";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <Link
          href="/produk"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#263238] hover:text-[#2E7D32]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8">
          {/* Image */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#E8F5E9] border border-[#E0E0E0]">
              <img
                src={primaryImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
                  {product.category.name}
                </span>
                {product.isOrganic && product.category.slug !== "organik" && (
                  <span className="px-3 py-1 rounded-full bg-[#2E7D32] text-white text-xs font-semibold">
                    Organik
                  </span>
                )}
                {product.isHydroponic && product.category.slug !== "hidroponik" && (
                  <span className="px-3 py-1 rounded-full bg-[#4CAF50] text-white text-xs font-semibold">
                    Hidroponik
                  </span>
                )}
              </div>

              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238]">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="inline-flex items-center gap-1 font-medium text-[#263238]">
                  <Star className="w-4 h-4 text-[#FFB74D] fill-[#FFB74D]" />
                  {product.ratingAvg.toFixed(1)} ({product.reviewCount} ulasan)
                </span>
                <span className="inline-flex items-center gap-1">
                  <PackageCheck className="w-4 h-4 text-[#4CAF50]" />
                  Stok: {product.stockKg} {product.unit}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-[#4CAF50]" />
                  Panen: {formatDateID(product.harvestDate)}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-heading font-bold text-3xl text-[#2E7D32]">
                    {formatRupiah(product.pricePerKg)}
                  </span>
                  <span className="text-sm text-gray-500">/{product.unit}</span>
                </div>
                {product.wholesalePrice && (
                  <p className="text-xs text-[#263238]">
                    Harga Grosir (min. {product.minWholesaleKg} {product.unit}):{" "}
                    <strong className="text-[#2E7D32]">
                      {formatRupiah(product.wholesalePrice)}/{product.unit}
                    </strong>
                  </p>
                )}
              </div>

              <p className="text-sm text-[#263238]/80 leading-relaxed">{product.description}</p>

              {/* Farmer Card */}
              <div className="p-4 rounded-2xl border border-[#E0E0E0] flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-semibold text-sm text-[#263238]">
                      {product.farmer.farmName}
                    </span>
                    {product.farmer.isVerifiedFarmer && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded-full font-semibold">
                        <ShieldCheck className="w-3 h-3" /> Terverifikasi
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#4CAF50]" />
                    {product.farmer.location} &bull; Petani: {product.farmer.user.name}
                  </p>
                </div>
                <Link
                  href={
                    user
                      ? `/dashboard/${
                          user.role === "PEMBELI_BISNIS" ? "bisnis" : "konsumen"
                        }?tab=chat&peer=${product.farmer.userId}`
                      : "/login"
                  }
                  className="px-3.5 py-2 rounded-xl border border-[#2E7D32] text-[#2E7D32] text-xs font-semibold hover:bg-[#E8F5E9] inline-flex items-center gap-1.5 shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat Petani</span>
                </Link>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E0E0E0]">
              <div className="flex items-center border border-[#E0E0E0] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-gray-100 cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={product.stockKg}
                  value={qty}
                  onChange={(e) =>
                    setQty(Math.max(1, Math.min(product.stockKg, Number(e.target.value) || 1)))
                  }
                  aria-label="Jumlah kilogram"
                  className="w-14 text-center text-sm font-semibold py-2.5 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stockKg, q + 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-gray-100 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product.id, qty)}
                disabled={product.stockKg <= 0}
                className="flex-1 py-3 px-5 rounded-full bg-[#245C38] text-white text-xs sm:text-sm font-semibold hover:bg-[#1b472b] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <ShoppingCart className="w-4 h-4 text-[#F4C542]" />
                <span>+ Keranjang</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stockKg <= 0}
                className="py-3 px-5 rounded-full bg-[#F4C542] text-[#252A25] text-xs sm:text-sm font-bold hover:bg-[#eab933] disabled:opacity-50 cursor-pointer shadow-xs"
              >
                Beli Sekarang
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label="Simpan ke Favorit"
                className={`p-3 rounded-full border transition-colors cursor-pointer ${
                  isFavorite(product.id)
                    ? "bg-red-500 border-red-500 text-white"
                    : "border-[#E3E8E2] text-[#252A25] hover:bg-[#EAF4E7]"
                }`}
              >
                <Heart className={`w-5 h-5 ${isFavorite(product.id) ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E0E0E0] p-6 space-y-5">
            <h2 className="font-heading font-bold text-xl text-[#263238]">
              Ulasan Pembeli ({product.reviews.length})
            </h2>
            {product.reviews.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada ulasan untuk produk ini.</p>
            ) : (
              <div className="space-y-4">
                {product.reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0]/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#263238]">{rev.user.name}</span>
                      <span className="text-xs text-gray-400">{formatDateID(rev.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#FFB74D]">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                      <span className="text-xs font-semibold text-[#263238] ml-1">
                        {rev.rating}/5
                      </span>
                    </div>
                    {rev.comment ? (
                      <p className="text-sm text-gray-700">{rev.comment}</p>
                    ) : (
                      <p className="text-xs italic text-gray-400">
                        Memberikan penilaian bintang tanpa catatan tambahan.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E0E0E0] p-6 space-y-4 h-fit">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-lg text-[#263238]">
                  Penilaian Produk
                </h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAFAFA] border border-[#E0E0E0] text-gray-500">
                  Opsional
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Cukup pilih parameter bintang di bawah ini. Komentar bersifat opsional.
              </p>
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0]">
                <StarRatingInput
                  value={rating}
                  onChange={setRating}
                  label="Kualitas & Kesegaran Panen"
                />
              </div>
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-gray-600">
                  Sorotan Kualitas Pangan{" "}
                  <span className="font-normal text-gray-400">(Opsional)</span>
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
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Komentar Kualitas Produk Pangan{" "}
                  <span className="font-normal text-gray-400">(Opsional)</span>
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Boleh dikosongkan, atau tulis pengalaman kesegaran produk..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256628] disabled:opacity-50 cursor-pointer"
              >
                {submittingReview ? "Mengirim..." : "Kirim Penilaian Bintang"}
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
