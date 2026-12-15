"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  FileText,
  Receipt,
  Repeat,
  Heart,
  MessageCircle,
  MapPin,
  Printer,
} from "lucide-react";
import { DashboardShell, DashboardNavItem } from "@/components/DashboardShell";
import { ChatPanel } from "@/components/ChatPanel";
import { useApp } from "@/components/Providers";
import { formatRupiah, formatDateID } from "@/lib/format";

function BisnisDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loadingUser, showToast } = useApp();

  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "grosir");
  const initialPeer = searchParams.get("peer") || undefined;

  const [products, setProducts] = useState<any[]>([]);
  const [cityFilter, setCityFilter] = useState("semua");
  const [orders, setOrders] = useState<any[]>([]);
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);

  // Wholesale quick order / RFQ state
  const [selectedProdId, setSelectedProdId] = useState("");
  const [qtyKg, setQtyKg] = useState("50");
  const [targetPrice, setTargetPrice] = useState("11000");
  const [rfqNotes, setRfqNotes] = useState("");
  const [isRoutine, setIsRoutine] = useState(true);

  useEffect(() => {
    if (!loadingUser && (!user || (user.role !== "PEMBELI_BISNIS" && user.role !== "ADMIN"))) {
      router.push("/login");
    }
  }, [loadingUser, user, router]);

  const loadData = async () => {
    const [pRes, oRes, rRes, fRes] = await Promise.all([
      fetch(`/api/products?city=${cityFilter}`),
      fetch("/api/orders"),
      fetch("/api/rfq"),
      fetch("/api/favorites"),
    ]);
    if (pRes.ok) {
      const prods = (await pRes.json()).products || [];
      setProducts(prods);
      if (!selectedProdId && prods[0]) setSelectedProdId(prods[0].id);
    }
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
    if (rRes.ok) setRfqs((await rRes.json()).rfqs || []);
    if (fRes.ok) setFavorites((await fRes.json()).favorites || []);
  };

  useEffect(() => {
    if (user) loadData();
  }, [user, cityFilter]);

  const handleWholesaleOrder = async (productId: string, minKg: number) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shippingAddress: user?.address || "Jl. Sabang No. 22, Menteng",
        shippingCity: user?.city || "Jakarta Pusat",
        paymentMethod: "TRANSFER_BANK",
        isRoutine,
        directItems: [{ productId, quantityKg: Math.max(20, minKg) }],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Pesanan grosir ${data.order.orderNumber} dibuat!`, "success");
      await loadData();
      setActiveTab("invoice");
    } else {
      showToast(data.error || "Gagal membuat pesanan grosir.", "error");
    }
  };

  const handleSubmitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/rfq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: selectedProdId,
        requestedQtyKg: Number(qtyKg),
        targetPricePerKg: Number(targetPrice),
        notes: rfqNotes,
      }),
    });
    if (res.ok) {
      showToast("Permintaan penawaran harga (RFQ) terkirim ke petani!", "success");
      setRfqNotes("");
      await loadData();
    }
  };

  const navItems: DashboardNavItem[] = [
    { id: "grosir", label: "Beli Grosir", icon: <Building2 className="w-4 h-4" /> },
    { id: "rfq", label: "Penawaran Harga", icon: <FileText className="w-4 h-4" />, badge: rfqs.length },
    { id: "invoice", label: "Riwayat & Invoice", icon: <Receipt className="w-4 h-4" />, badge: orders.length },
    { id: "pemasok", label: "Pemasok Favorit", icon: <Heart className="w-4 h-4" /> },
    { id: "chat", label: "Chat Petani", icon: <MessageCircle className="w-4 h-4" /> },
  ];

  return (
    <DashboardShell
      title="Dashboard Pembeli Bisnis"
      subtitle={user?.buyerProfile?.businessName || "Pengadaan bahan pangan grosir untuk UMKM, Restoran & Hotel"}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "grosir" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#2E7D32]" />
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E0E0E0] text-sm bg-white"
              >
                <option value="semua">Semua Wilayah Petani</option>
                <option value="Bandung">Bandung Barat / Lembang</option>
                <option value="Batu">Kota Batu, Jawa Timur</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#263238]">
              <input
                type="checkbox"
                checked={isRoutine}
                onChange={(e) => setIsRoutine(e.target.checked)}
                className="accent-[#2E7D32]"
              />
              <Repeat className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>Tandai sebagai Pemesanan Rutin Mingguan</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                      {p.category?.name}
                    </span>
                    <h3 className="font-heading font-bold text-base text-[#263238] mt-1.5">
                      {p.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {p.farmer.farmName} &bull; {p.farmer.city}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Harga Eceran:</span>
                    <span className="line-through text-gray-400">{formatRupiah(p.pricePerKg)}/kg</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#2E7D32]">
                    <span>Harga Grosir (min. {p.minWholesaleKg} kg):</span>
                    <span>{formatRupiah(p.wholesalePrice || p.pricePerKg)}/kg</span>
                  </div>
                  <div className="flex justify-between text-gray-600 pt-1">
                    <span>Stok Tersedia:</span>
                    <span className="font-semibold">{p.stockKg} kg</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={p.stockKg < p.minWholesaleKg}
                  onClick={() => handleWholesaleOrder(p.id, p.minWholesaleKg)}
                  className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628] disabled:opacity-50 cursor-pointer"
                >
                  Pesan Grosir ({p.minWholesaleKg} kg)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "rfq" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4 h-fit">
            <h2 className="font-heading font-bold text-lg">Ajukan Penawaran Harga (RFQ)</h2>
            <form onSubmit={handleSubmitRfq} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Pilih Komoditas</label>
                <select
                  value={selectedProdId}
                  onChange={(e) => setSelectedProdId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.farmer.farmName})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kebutuhan (kg)</label>
                  <input
                    type="number"
                    required
                    min={10}
                    value={qtyKg}
                    onChange={(e) => setQtyKg(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Target Harga/kg (Rp)</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Catatan Jadwal / Kualitas</label>
                <textarea
                  rows={2}
                  value={rfqNotes}
                  onChange={(e) => setRfqNotes(e.target.value)}
                  placeholder="Contoh: Kebutuhan rutin restoran setiap Senin & Kamis"
                  className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold cursor-pointer"
              >
                Kirim Penawaran ke Petani
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-heading font-bold text-lg">Daftar Permintaan Penawaran</h3>
            {rfqs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-8 text-center text-sm text-gray-500">
                Belum ada pengajuan RFQ.
              </div>
            ) : (
              rfqs.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-4 flex items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-sm text-[#263238]">
                      {r.product.name} ({r.requestedQtyKg} kg)
                    </p>
                    <p className="text-gray-500">
                      Petani: {r.farmer.farmName} &bull; Target: {formatRupiah(r.targetPricePerKg)}/kg
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold">
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "invoice" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg">Riwayat Pembelian &amp; Invoice</h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl border border-[#E0E0E0] bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Halaman Invoice
            </button>
          </div>
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-10 text-center text-sm text-gray-500">
              Belum ada transaksi grosir.
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2 pb-2 border-b border-[#E0E0E0]">
                  <div>
                    <span className="font-heading font-bold text-sm">INV / {ord.orderNumber}</span>
                    {ord.isRoutine && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#FFB74D]/25 text-[#E65100] text-[10px] font-bold">
                        Rutin
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">{formatDateID(ord.createdAt)}</span>
                </div>
                {ord.items.map((it: any) => (
                  <div key={it.id} className="flex justify-between text-sm">
                    <span>
                      {it.productName} &times; {it.quantityKg} kg
                    </span>
                    <span className="font-semibold">{formatRupiah(it.totalPrice)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#E0E0E0] flex justify-between text-sm font-bold text-[#2E7D32]">
                  <span>Total Tagihan (termasuk ongkir)</span>
                  <span>{formatRupiah(ord.totalAmount)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "pemasok" && (
        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-4">
          <h2 className="font-heading font-bold text-lg">Daftar Pemasok Favorit</h2>
          {favorites.length === 0 ? (
            <p className="text-sm text-gray-500">
              Tandai produk dari petani favorit Anda untuk akses pengadaan lebih cepat.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {favorites.map((f) => (
                <div key={f.id} className="p-4 rounded-xl border border-[#E0E0E0] flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-sm">{f.product.farmer.farmName}</p>
                    <p className="text-xs text-gray-500">{f.product.name}</p>
                  </div>
                  <span className="text-xs font-bold text-[#2E7D32]">
                    {formatRupiah(f.product.wholesalePrice || f.product.pricePerKg)}/kg
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "chat" && <ChatPanel initialPeerId={initialPeer} />}
    </DashboardShell>
  );
}

export default function BisnisDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Memuat dashboard...</div>}>
      <BisnisDashboardContent />
    </Suspense>
  );
}
