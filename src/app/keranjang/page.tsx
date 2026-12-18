"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Truck,
  ShieldCheck,
  MapPin,
  AlertTriangle,
  LogIn,
  UserPlus,
  ShoppingBag,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { useApp } from "@/components/Providers";
import { formatRupiah } from "@/lib/format";
import { getDashboardPathForRole } from "@/lib/auth-client";

export default function PublicCartPage() {
  const router = useRouter();
  const {
    user,
    cartItems,
    cartCount,
    updateCartItemQty,
    clearCart,
    refreshCart,
    showToast,
  } = useApp();

  const [recommended, setRecommended] = useState<ProductCardData[]>([]);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Jakarta Selatan");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [notes, setNotes] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (user) {
      setAddress((prev) => prev || user.address || "");
      setCity((prev) => prev || user.city || "Jakarta Selatan");
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setRecommended((d.products || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const getEffectivePrice = (item: (typeof cartItems)[number]) => {
    const useWholesale =
      (user?.role === "PEMBELI_BISNIS" ||
        item.quantity >= (item.product.minWholesaleKg || 20)) &&
      item.product.wholesalePrice;
    return useWholesale && item.product.wholesalePrice
      ? item.product.wholesalePrice
      : item.product.pricePerKg;
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + getEffectivePrice(item) * item.quantity,
    0
  );
  const shippingFee = cartItems.length > 0 ? 12000 : 0;
  const totalAmount = subtotal + shippingFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login?redirect=/keranjang");
      return;
    }
    if (!address.trim() || !city.trim()) {
      showToast("Mohon lengkapi alamat dan kota pengiriman.", "error");
      return;
    }

    setCheckingOut(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: address,
          shippingCity: city,
          paymentMethod,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal memproses pesanan.", "error");
        setCheckingOut(false);
        return;
      }

      await refreshCart();
      showToast(data.message || "Pesanan berhasil dibuat!", "success");
      router.push(
        user.role === "PEMBELI_BISNIS"
          ? "/dashboard/bisnis?tab=invoice"
          : `${getDashboardPathForRole(user.role)}?tab=pesanan`
      );
    } catch {
      showToast("Terjadi gangguan jaringan saat checkout.", "error");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#252A25]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/produk"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#245C38] hover:underline mb-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Lanjut Belanja Produk Lain</span>
            </Link>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#252A25]">
              Keranjang Belanja ({cartCount} kg)
            </h1>
          </div>

          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="px-3.5 py-2 rounded-full border border-red-200 bg-white text-red-600 text-xs font-semibold hover:bg-red-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Kosongkan Keranjang</span>
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="space-y-10">
            <div className="bg-white rounded-3xl border border-[#E3E8E2] p-10 sm:p-14 text-center space-y-4 shadow-2xs">
              <span className="w-16 h-16 rounded-2xl bg-[#EAF4E7] text-[#245C38] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </span>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="font-heading font-bold text-xl text-[#252A25]">
                  Keranjang Belanja Masih Kosong
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Anda dapat langsung memilih sayur, buah, dan bahan pangan segar tanpa harus login
                  terlebih dahulu.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href="/produk"
                  className="px-6 py-3 rounded-full bg-[#245C38] text-white text-xs sm:text-sm font-semibold hover:bg-[#1b472b] inline-flex items-center gap-2 shadow-sm"
                >
                  <span>Mulai Belanja Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/paket-sayur"
                  className="px-5 py-3 rounded-full bg-[#FFF4DC] border border-[#F4C542]/50 text-[#252A25] text-xs sm:text-sm font-semibold hover:bg-[#F4C542]/30"
                >
                  Lihat Paket Sayur Rp50.000
                </Link>
              </div>
            </div>

            {recommended.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-heading font-bold text-lg sm:text-xl text-[#252A25]">
                  Rekomendasi Panen Segar Hari Ini
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {recommended.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left: Cart Items List */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E3E8E2] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E3E8E2]">
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#252A25] flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#245C38]" />
                  <span>Daftar Hasil Panen Pilihan</span>
                </h2>
                {!user && (
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EAF4E7] text-[#245C38]">
                    Tersimpan Otomatis
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#E3E8E2]">
                {cartItems.map((item) => {
                  const unitPrice = getEffectivePrice(item);
                  const isWholesaleApplied = unitPrice !== item.product.pricePerKg;
                  const imgUrl =
                    item.product.images?.find((i) => i.isPrimary)?.url ||
                    item.product.images?.[0]?.url ||
                    "/images/fresh-harvest-crate.jpg";

                  return (
                    <div
                      key={item.id}
                      className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Link
                          href={`/produk/${item.product.id}`}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[#EAF4E7] border border-[#E3E8E2] shrink-0"
                        >
                          <img
                            src={imgUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0 space-y-1">
                          <Link
                            href={`/produk/${item.product.id}`}
                            className="font-heading font-semibold text-sm sm:text-base text-[#252A25] hover:text-[#245C38] block truncate"
                          >
                            {item.product.name}
                          </Link>
                          <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-[#4CAF50] shrink-0" />
                            <span>
                              {item.product.farmer.farmName} &bull; {item.product.farmer.city}
                            </span>
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-[#245C38]">
                              {formatRupiah(unitPrice)}/{item.product.unit}
                            </span>
                            {isWholesaleApplied && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4DC] text-[#252A25]">
                                Harga Grosir Aktif
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-19 sm:pl-0">
                        <div className="flex items-center border border-[#E3E8E2] rounded-xl bg-[#FFFDF5]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartItemQty(item.id, item.productId, item.quantity - 1)
                            }
                            aria-label="Kurangi jumlah"
                            className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-[#EAF4E7] rounded-l-xl cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-3 text-xs sm:text-sm font-semibold min-w-14 text-center">
                            {item.quantity} {item.product.unit}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartItemQty(item.id, item.productId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.product.stockKg}
                            aria-label="Tambah jumlah"
                            className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-[#EAF4E7] disabled:opacity-40 rounded-r-xl cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right min-w-22">
                          <span className="font-heading font-bold text-sm text-[#252A25] block">
                            {formatRupiah(unitPrice * item.quantity)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => updateCartItemQty(item.id, item.productId, 0)}
                          aria-label="Hapus produk"
                          className="p-2 rounded-xl text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Summary & Checkout Form */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E3E8E2] p-5 sm:p-6 shadow-2xs space-y-5">
              <h2 className="font-heading font-bold text-lg text-[#252A25]">
                Ringkasan &amp; Pengiriman
              </h2>

              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252A25] mb-1.5">
                    Alamat Lengkap Pengiriman
                  </label>
                  <textarea
                    rows={2}
                    required={Boolean(user)}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Contoh: Jl. Cipete Raya No. 18, RT 04/02"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] focus:bg-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#252A25] mb-1.5">
                      Kota Tujuan
                    </label>
                    <input
                      type="text"
                      required={Boolean(user)}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] focus:bg-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#252A25] mb-1.5">
                      Metode Pembayaran
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] focus:bg-white outline-none"
                    >
                      <option value="QRIS">QRIS (Sandbox)</option>
                      <option value="TRANSFER_BANK">Transfer Bank VA</option>
                      <option value="EWALLET">E-Wallet</option>
                      <option value="XENDIT_SANDBOX">Xendit Sandbox</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252A25] mb-1.5">
                    Catatan untuk Petani / Kurir GOPANG{" "}
                    <span className="font-normal text-gray-400">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Pilih tomat yang belum terlalu lembek..."
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] focus:bg-white outline-none"
                  />
                </div>

                {/* Price Breakdown */}
                <div className="p-4 rounded-2xl bg-[#FFFDF5] border border-[#E3E8E2] space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Subtotal Hasil Panen ({cartCount} kg)</span>
                    <span className="font-semibold">{formatRupiah(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 inline-flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-[#245C38]" />
                      Ongkos Kirim GOPANG
                    </span>
                    <span className="font-semibold">{formatRupiah(shippingFee)}</span>
                  </div>
                  <div className="pt-2.5 border-t border-[#E3E8E2] flex items-center justify-between text-base font-heading font-bold text-[#245C38]">
                    <span>Total Pembayaran</span>
                    <span>{formatRupiah(totalAmount)}</span>
                  </div>
                </div>

                {user ? (
                  <>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Transaksi berjalan dalam Mode Sandbox. Pesanan Anda langsung diteruskan ke
                        dashboard petani &amp; kurir GOPANG.
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={checkingOut}
                      className="w-full py-3.5 rounded-full bg-[#245C38] text-white font-semibold text-sm hover:bg-[#1b472b] disabled:opacity-50 cursor-pointer shadow-md transition-colors"
                    >
                      {checkingOut ? "Memproses Pesanan..." : "Buat Pesanan Sekarang"}
                    </button>
                  </>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#EAF4E7]/75 border border-[#4CAF50]/35 space-y-3">
                    <div className="flex items-start gap-2.5 text-xs text-[#252A25]">
                      <ShieldCheck className="w-4 h-4 text-[#245C38] shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        <strong>Isi keranjang Anda aman tersimpan!</strong> Masuk atau daftar akun
                        pembeli untuk menyelesaikan pembayaran &amp; pelacakan kurir GOPANG.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Link
                        href="/login?redirect=/keranjang"
                        className="py-2.5 px-4 rounded-full bg-[#245C38] text-white text-xs font-bold text-center hover:bg-[#1b472b] inline-flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Masuk &amp; Checkout</span>
                      </Link>
                      <Link
                        href="/register?redirect=/keranjang"
                        className="py-2.5 px-4 rounded-full bg-white border border-[#245C38] text-[#245C38] text-xs font-bold text-center hover:bg-[#EAF4E7] inline-flex items-center justify-center gap-1.5"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Daftar Pembeli</span>
                      </Link>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
