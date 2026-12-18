"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  CheckCircle2,
  ShoppingCart,
  CalendarSync,
  Truck,
  ArrowRight,
  Sprout,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { useApp } from "@/components/Providers";

export default function PaketSayurPage() {
  const router = useRouter();
  const { user, addToCart, showToast } = useApp();

  const [veggies, setVeggies] = useState<ProductCardData[]>([]);
  const [deliveryDay, setDeliveryDay] = useState("Senin Pagi");
  const [address, setAddress] = useState("");
  const [addingBundle, setAddingBundle] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    if (user?.address) {
      setAddress(user.address);
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const all: ProductCardData[] = d.products || [];
        const picked = all.filter(
          (p) =>
            p.category?.slug === "sayuran" ||
            p.category?.slug === "hidroponik" ||
            p.category?.slug === "organik"
        );
        setVeggies(picked.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  // Works WITHOUT login: adds the curated vegetable bundle straight to Guest/User Cart!
  const handleAddBundleToCart = async () => {
    if (veggies.length === 0) return;
    setAddingBundle(true);
    for (const v of veggies.slice(0, 3)) {
      await addToCart(v.id, 1);
    }
    setAddingBundle(false);
    showToast("Paket Sayur Dapur berhasil dimasukkan ke keranjang!", "success", {
      href: "/keranjang",
      label: "Buka Keranjang",
    });
  };

  const handleActivateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login?redirect=/paket-sayur");
      return;
    }
    if (!address.trim()) {
      showToast("Mohon isi alamat pengiriman mingguan Anda.", "error");
      return;
    }
    setSubscribing(true);
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        packageName: "Paket Sayur Dapur",
        priceWeekly: 50000,
        deliveryDay,
        address,
      }),
    });
    setSubscribing(false);
    if (res.ok) {
      showToast("Langganan Paket Sayur Dapur Mingguan aktif!", "success");
      router.push("/dashboard/konsumen?tab=langganan");
    } else {
      showToast("Gagal mengaktifkan langganan.", "error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#252A25]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl border border-[#E3E8E2] p-6 sm:p-10 shadow-2xs">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4DC] text-[#245C38] text-xs font-bold border border-[#F4C542]/50">
              <Sparkles className="w-3.5 h-3.5" />
              Favorit Keluarga &bull; Rp50.000 / Minggu
            </span>

            <h1 className="font-heading font-bold text-2xl sm:text-4xl text-[#252A25] leading-tight">
              Paket Sayur Dapur Segar{" "}
              <span className="text-[#245C38]">Langsung dari Kebun Petani</span>
            </h1>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Solusi praktis kebutuhan sayur keluarga selama seminggu. Dipetik pukul 05.00 pagi dari
              kebun petani Lembang &amp; Batu, bebas layu, dan diantar langsung oleh kurir GOPANG.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              {[
                "Tomat Merah Lembang Segar (1 kg)",
                "Pakcoy Hidroponik Bebas Pestisida (1 kg)",
                "Wortel Organik Manis Bumiaji (1 kg)",
                "Selada Romaine & Cabai Merah Segar",
                "Bebas jeda atau ubah jadwal kapan saja",
                "Diantar kurir GOPANG < 24 jam dari panen",
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#245C38] shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddBundleToCart}
                disabled={addingBundle || veggies.length === 0}
                className="px-6 py-3.5 rounded-full bg-[#245C38] text-white text-xs sm:text-sm font-bold hover:bg-[#1b472b] disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <ShoppingCart className="w-4 h-4 text-[#F4C542]" />
                <span>
                  {addingBundle ? "Menambahkan..." : "Beli Sekali (Masukkan ke Keranjang)"}
                </span>
              </button>
              <Link
                href="/produk"
                className="px-5 py-3.5 rounded-full border border-[#E3E8E2] text-[#252A25] text-xs sm:text-sm font-semibold hover:bg-[#EAF4E7]"
              >
                Pilih Satuan Sendiri
              </Link>
            </div>
          </div>

          {/* Right Subscription Box */}
          <div className="lg:col-span-5 bg-[#FFFDF5] rounded-3xl border border-[#E3E8E2] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#EAF4E7] text-[#245C38] flex items-center justify-center">
                <CalendarSync className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-heading font-bold text-base text-[#252A25]">
                  Aktifkan Langganan Rutin
                </h2>
                <p className="text-xs text-gray-500">Otomatis dikirim setiap minggu</p>
              </div>
            </div>

            <form onSubmit={handleActivateSubscription} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#252A25] mb-1">
                  Pilih Hari Pengantaran GOPANG
                </label>
                <select
                  value={deliveryDay}
                  onChange={(e) => setDeliveryDay(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E3E8E2] text-sm focus:border-[#245C38] outline-none"
                >
                  <option value="Senin Pagi">Senin Pagi (07.00 – 10.00 WIB)</option>
                  <option value="Rabu Pagi">Rabu Pagi (07.00 – 10.00 WIB)</option>
                  <option value="Sabtu Pagi">Sabtu Pagi (07.00 – 10.00 WIB)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252A25] mb-1">
                  Alamat Rumah
                </label>
                <input
                  type="text"
                  required={Boolean(user)}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Cipete Raya No. 18, Jakarta Selatan"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E3E8E2] text-sm focus:border-[#245C38] outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#EAF4E7]/70 text-xs text-[#245C38] flex items-center justify-between font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  Biaya Langganan Mingguan
                </span>
                <span className="text-sm font-bold">Rp50.000 / minggu</span>
              </div>

              <button
                type="submit"
                disabled={subscribing}
                className="w-full py-3 rounded-full bg-[#F4C542] text-[#252A25] font-bold text-xs sm:text-sm hover:bg-[#eab933] inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <span>
                  {user
                    ? subscribing
                      ? "Mengaktifkan..."
                      : "Mulai Langganan Mingguan"
                    : "Masuk untuk Langganan Rutin"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Included Fresh Produce Preview */}
        {veggies.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sprout className="w-5 h-5 text-[#245C38]" />
              <h2 className="font-heading font-bold text-xl text-[#252A25]">
                Komoditas Segar dalam Paket Minggu Ini
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {veggies.map((v) => (
                <ProductCard key={v.id} product={v} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
