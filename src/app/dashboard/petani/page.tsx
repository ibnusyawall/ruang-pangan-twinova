"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Sprout,
  ClipboardList,
  Wallet,
  BookOpen,
  Sparkles,
  MessageCircle,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { DashboardShell, DashboardNavItem } from "@/components/DashboardShell";
import { RevenueChart } from "@/components/RevenueChart";
import { ChatPanel } from "@/components/ChatPanel";
import { useApp } from "@/components/Providers";
import { formatRupiah, formatDateID } from "@/lib/format";

interface FarmerProduct {
  id: string;
  name: string;
  categoryId: string;
  pricePerKg: number;
  wholesalePrice?: number | null;
  stockKg: number;
  soldKg: number;
  searchHits: number;
  isAvailable: boolean;
  harvestDate: string;
  description: string;
  category: { id: string; name: string };
  images: { url: string }[];
}

interface FarmerOrder {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  buyer: { name: string; city?: string | null };
  items: {
    id: string;
    productName: string;
    quantityKg: number;
    totalPrice: number;
    farmerNet: number;
    status: string;
  }[];
}

export default function PetaniDashboardPage() {
  const router = useRouter();
  const { user, loadingUser, showToast } = useApp();
  const [activeTab, setActiveTab] = useState("overview");

  const [products, setProducts] = useState<FarmerProduct[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [orders, setOrders] = useState<FarmerOrder[]>([]);
  const [marketPrices, setMarketPrices] = useState<any[]>([]);
  const [rfqs, setRfqs] = useState<any[]>([]);

  // Modal dialog ref (Modern Web Guidance native <dialog>)
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formCatId, setFormCatId] = useState("");
  const [formPrice, setFormPrice] = useState("15000");
  const [formWholesale, setFormWholesale] = useState("12500");
  const [formStock, setFormStock] = useState("100");
  const [formDesc, setFormDesc] = useState("");
  const [formImage, setFormImage] = useState("/images/fresh-harvest-crate.jpg");
  const [formAvailable, setFormAvailable] = useState(true);

  useEffect(() => {
    if (!loadingUser && (!user || (user.role !== "PETANI" && user.role !== "ADMIN"))) {
      router.push("/login");
    }
  }, [loadingUser, user, router]);

  const loadData = async () => {
    if (!user?.farmerProfile?.id && user?.role !== "ADMIN") return;
    const fId = user.farmerProfile?.id || "";
    const [pRes, cRes, oRes, mRes, rRes] = await Promise.all([
      fetch(`/api/products?all=true${fId ? `&farmerId=${fId}` : ""}`),
      fetch("/api/categories"),
      fetch("/api/orders"),
      fetch("/api/market-prices"),
      fetch("/api/rfq"),
    ]);
    if (pRes.ok) setProducts((await pRes.json()).products || []);
    if (cRes.ok) {
      const cats = (await cRes.json()).categories || [];
      setCategories(cats);
      if (!formCatId && cats[0]) setFormCatId(cats[0].id);
    }
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
    if (mRes.ok) setMarketPrices((await mRes.json()).prices || []);
    if (rRes.ok) setRfqs((await rRes.json()).rfqs || []);
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormName("");
    setFormPrice("15000");
    setFormWholesale("12500");
    setFormStock("100");
    setFormDesc("");
    setFormImage("/images/fresh-harvest-crate.jpg");
    setFormAvailable(true);
    dialogRef.current?.showModal();
  };

  const openEditModal = (p: FarmerProduct) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormCatId(p.categoryId);
    setFormPrice(String(p.pricePerKg));
    setFormWholesale(String(p.wholesalePrice || ""));
    setFormStock(String(p.stockKg));
    setFormDesc(p.description);
    setFormImage(p.images?.[0]?.url || "/images/fresh-harvest-crate.jpg");
    setFormAvailable(p.isAvailable);
    dialogRef.current?.showModal();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formName,
      categoryId: formCatId,
      pricePerKg: Number(formPrice),
      wholesalePrice: formWholesale ? Number(formWholesale) : null,
      stockKg: Number(formStock),
      description: formDesc,
      imageUrl: formImage,
      isAvailable: formAvailable,
    };

    const res = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      dialogRef.current?.close();
      showToast(editingId ? "Produk diperbarui!" : "Produk panen ditambahkan!", "success");
      await loadData();
    } else {
      showToast("Gagal menyimpan produk.", "error");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Produk dihapus.", "info");
      await loadData();
    } else {
      const d = await res.json();
      showToast(d.error || "Gagal menghapus produk.", "error");
    }
  };

  const updateOrderItemStatus = async (orderId: string, itemId: string, action: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, action }),
    });
    if (res.ok) {
      showToast(`Status diperbarui: ${action}`, "success");
      await loadData();
    }
  };

  const updateRfqStatus = async (id: string, status: string) => {
    const res = await fetch("/api/rfq", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Penawaran ${status}`, "success");
      await loadData();
    }
  };

  const totalGross = orders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.totalPrice, 0),
    0
  );
  const totalNet = orders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.farmerNet, 0),
    0
  );
  const totalStock = products.reduce((s, p) => s + p.stockKg, 0);
  const totalSold = products.reduce((s, p) => s + p.soldKg, 0);

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Ringkasan", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "produk", label: "Produk Saya", icon: <Sprout className="w-4 h-4" /> },
    { id: "pesanan", label: "Pesanan", icon: <ClipboardList className="w-4 h-4" />, badge: orders.length },
    { id: "keuangan", label: "Keuangan", icon: <Wallet className="w-4 h-4" /> },
    { id: "edukasi", label: "Info & Harga", icon: <BookOpen className="w-4 h-4" /> },
    { id: "ai", label: "Prediksi AI", icon: <Sparkles className="w-4 h-4" /> },
    { id: "chat", label: "Chat", icon: <MessageCircle className="w-4 h-4" /> },
  ];

  const topSearched = [...products].sort((a, b) => b.searchHits - a.searchHits).slice(0, 3);

  return (
    <DashboardShell
      title="Dashboard Petani"
      subtitle={user?.farmerProfile?.farmName || "Kelola hasil panen & pesanan Anda"}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Pendapatan Bersih", value: formatRupiah(totalNet + (user?.farmerProfile?.totalRevenue || 0)) },
              { label: "Produk Aktif", value: `${products.filter((p) => p.isAvailable).length} Komoditas` },
              { label: "Total Terjual", value: `${totalSold} kg` },
              { label: "Sisa Stok Kebun", value: `${totalStock} kg` },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
                <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                <p className="font-heading font-bold text-xl sm:text-2xl text-[#263238] mt-1">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <RevenueChart
            title="Tren Penjualan Mingguan (Kebun Anda)"
            data={[
              { label: "Sen", value: 1850000 },
              { label: "Sel", value: 2100000 },
              { label: "Rab", value: 3400000, highlight: true },
              { label: "Kam", value: 2750000 },
              { label: "Jum", value: 3100000 },
              { label: "Sab", value: 4200000, highlight: true },
              { label: "Min", value: 2900000 },
            ]}
          />
        </div>
      )}

      {activeTab === "produk" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading font-bold text-lg">Manajemen Hasil Panen</h2>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#256628] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-4 flex flex-col justify-between gap-3">
                <div className="flex gap-3">
                  <img
                    src={p.images?.[0]?.url || "/images/fresh-harvest-crate.jpg"}
                    alt={p.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#E8F5E9]"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded-full">
                      {p.category?.name}
                    </span>
                    <h3 className="font-heading font-semibold text-sm text-[#263238] truncate mt-1">
                      {p.name}
                    </h3>
                    <p className="text-sm font-bold text-[#2E7D32]">{formatRupiah(p.pricePerKg)}/kg</p>
                    <p className="text-xs text-gray-500">
                      Stok: {p.stockKg} kg &bull; {p.isAvailable ? "Tersedia" : "Nonaktif"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#E0E0E0]/60">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="flex-1 py-2 rounded-xl border border-[#E0E0E0] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#FAFAFA] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    className="py-2 px-3 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "pesanan" && (
        <div className="space-y-4">
          <h2 className="font-heading font-bold text-lg">Pesanan Masuk &amp; Riwayat</h2>
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-10 text-center text-sm text-gray-500">
              Belum ada pesanan masuk.
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E0E0E0]">
                  <div>
                    <span className="font-heading font-bold text-sm">{ord.orderNumber}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      Pembeli: {ord.buyer.name} ({ord.buyer.city || "Indonesia"})
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">{formatDateID(ord.createdAt)}</span>
                </div>

                {ord.items.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                    <div>
                      <p className="font-semibold text-sm">
                        {item.productName} ({item.quantityKg} kg)
                      </p>
                      <p className="text-xs text-[#2E7D32]">
                        Pendapatan Bersih: {formatRupiah(item.farmerNet)} &bull; Status:{" "}
                        <strong>{item.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.status === "MENUNGGU" && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateOrderItemStatus(ord.id, item.id, "DITERIMA")}
                            className="px-3 py-1.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold cursor-pointer"
                          >
                            Terima
                          </button>
                          <button
                            type="button"
                            onClick={() => updateOrderItemStatus(ord.id, item.id, "DITOLAK")}
                            className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-semibold cursor-pointer"
                          >
                            Tolak
                          </button>
                        </>
                      )}
                      {item.status === "DITERIMA" && (
                        <button
                          type="button"
                          onClick={() => updateOrderItemStatus(ord.id, item.id, "DISIAPKAN")}
                          className="px-3 py-1.5 rounded-xl bg-[#4CAF50] text-white text-xs font-semibold cursor-pointer"
                        >
                          Siapkan Produk
                        </button>
                      )}
                      {item.status === "DISIAPKAN" && (
                        <button
                          type="button"
                          onClick={() => updateOrderItemStatus(ord.id, item.id, "DISERAHKAN")}
                          className="px-3 py-1.5 rounded-xl bg-[#FFB74D] text-[#263238] text-xs font-bold cursor-pointer"
                        >
                          Serahkan ke GOPANG
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "keuangan" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
              <p className="text-xs text-gray-500">Total Penjualan Kotor</p>
              <p className="font-heading font-bold text-2xl text-[#263238] mt-1">
                {formatRupiah(totalGross)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
              <p className="text-xs text-gray-500">Komisi Platform (5%)</p>
              <p className="font-heading font-bold text-2xl text-amber-600 mt-1">
                {formatRupiah(totalGross - totalNet)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
              <p className="text-xs text-gray-500">Pendapatan Bersih Petani</p>
              <p className="font-heading font-bold text-2xl text-[#2E7D32] mt-1">
                {formatRupiah(totalNet)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4">
            <h3 className="font-heading font-bold text-base">Permintaan Penawaran Grosir (RFQ)</h3>
            {rfqs.length === 0 ? (
              <p className="text-xs text-gray-500">Belum ada permintaan penawaran harga.</p>
            ) : (
              rfqs.map((r) => (
                <div key={r.id} className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs space-y-0.5">
                    <p className="font-bold text-sm text-[#263238]">
                      {r.product.name} — {r.requestedQtyKg} kg
                    </p>
                    <p className="text-gray-600">
                      Pembeli: {r.buyer.name} &bull; Penawaran: {formatRupiah(r.targetPricePerKg)}/kg
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#E0E0E0] text-xs font-semibold">
                      {r.status}
                    </span>
                    {r.status === "MENUNGGU" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateRfqStatus(r.id, "DISETUJUI")}
                          className="px-3 py-1.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold cursor-pointer"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRfqStatus(r.id, "DITOLAK")}
                          className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-semibold cursor-pointer"
                        >
                          Tolak
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "edukasi" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">Harga Pasar Harian</h3>
            <div className="divide-y divide-[#E0E0E0]/60">
              {marketPrices.map((mp) => (
                <div key={mp.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#263238]">{mp.commodityName}</p>
                    <p className="text-xs text-gray-500">{mp.region}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#2E7D32]">{formatRupiah(mp.farmerPrice)}/kg</p>
                    <p className="text-[11px] text-gray-400">Pasar: {formatRupiah(mp.marketPrice)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">Tips Pengemasan &amp; Pemasaran</h3>
            <ul className="space-y-3 text-xs text-gray-700 leading-relaxed">
              <li className="p-3 rounded-xl bg-[#E8F5E9]/60">
                <strong>1. Panen Pagi Hari:</strong> Petik sayuran daun sebelum pukul 07.00 WIB agar
                kadar air dan kerenyahan optimal saat sampai di dapur pembeli.
              </li>
              <li className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0]">
                <strong>2. Kemasan Berventilasi:</strong> Gunakan keranjang berlubang atau kertas
                kraft untuk mencegah pengembunan berlebih selama pengiriman kurir.
              </li>
              <li className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0]">
                <strong>3. Foto Produk Cerah:</strong> Unggah foto hasil panen asli dengan pencahayaan
                alami untuk meningkatkan kepercayaan pembeli restoran dan hotel.
              </li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === "ai" && (
        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading font-bold text-lg">Prediksi Permintaan Pasar (AI Analytics)</h2>
              <p className="text-xs text-gray-500">
                Rekomendasi berbasis tren pencarian pembeli dan volume penjualan di Ruang Pangan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topSearched.map((p, idx) => (
              <div key={p.id} className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-2">
                <span className="text-[11px] font-bold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                  Prioritas #{idx + 1}
                </span>
                <h3 className="font-heading font-semibold text-sm text-[#263238]">{p.name}</h3>
                <p className="text-xs text-gray-600">
                  Dilihat {p.searchHits}x &bull; Terjual {p.soldKg} kg
                </p>
                <p className="text-xs text-[#2E7D32] font-medium">
                  Rekomendasi: Pertahankan stok minimal {Math.max(50, p.stockKg + 30)} kg untuk
                  memenuhi lonjakan permintaan akhir pekan.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "chat" && <ChatPanel />}

      {/* Native <dialog> for Create/Edit Product (Modern Web Guidance) */}
      <dialog
        ref={dialogRef}
        aria-labelledby="product-dialog-title"
        className="rounded-3xl border border-[#E0E0E0] p-0 w-full max-w-lg m-auto shadow-2xl bg-white"
      >
        <div className="p-5 border-b border-[#E0E0E0] flex items-center justify-between">
          <h3 id="product-dialog-title" className="font-heading font-bold text-lg text-[#263238]">
            {editingId ? "Edit Produk Panen" : "Tambah Produk Panen Baru"}
          </h3>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup dialog"
            className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSaveProduct} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Produk</label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Contoh: Bayam Merah Organik"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori</label>
              <select
                value={formCatId}
                onChange={(e) => setFormCatId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Stok Tersedia (kg)</label>
              <input
                type="number"
                required
                min={0}
                value={formStock}
                onChange={(e) => setFormStock(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Harga Eceran / kg (Rp)</label>
              <input
                type="number"
                required
                min={500}
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Harga Grosir / kg (Rp)</label>
              <input
                type="number"
                min={500}
                value={formWholesale}
                onChange={(e) => setFormWholesale(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">URL Foto Produk</label>
            <input
              type="text"
              value={formImage}
              onChange={(e) => setFormImage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Deskripsi Panen</label>
            <textarea
              rows={2}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={formAvailable}
              onChange={(e) => setFormAvailable(e.target.checked)}
              className="rounded accent-[#2E7D32]"
            />
            <span>Tampilkan produk sebagai tersedia di katalog</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="px-4 py-2 rounded-xl border border-[#E0E0E0] text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold cursor-pointer"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      </dialog>
    </DashboardShell>
  );
}
