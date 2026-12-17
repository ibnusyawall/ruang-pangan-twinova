"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Sprout,
  Receipt,
  Settings,
  ShieldCheck,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { DashboardShell, DashboardNavItem } from "@/components/DashboardShell";
import { RevenueChart } from "@/components/RevenueChart";
import { ChatPanel } from "@/components/ChatPanel";
import { useApp } from "@/components/Providers";
import { formatRupiah, formatDateTimeID, getRoleLabel } from "@/lib/format";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loadingUser, showToast } = useApp();
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [newCatName, setNewCatName] = useState("");
  const [commission, setCommission] = useState("5");
  const [shippingFee, setShippingFee] = useState("12000");

  useEffect(() => {
    if (!loadingUser && (!user || user.role !== "ADMIN")) {
      router.push("/login");
    }
  }, [loadingUser, user, router]);

  const loadAdmin = async () => {
    const [aRes, oRes, cRes] = await Promise.all([
      fetch("/api/admin", { cache: "no-store" }),
      fetch("/api/orders", { cache: "no-store" }),
      fetch("/api/categories", { cache: "no-store" }),
    ]);
    if (aRes.ok) {
      const json = await aRes.json();
      setData(json);
      if (json.settings) {
        setCommission(String(json.settings.commissionPercent));
        setShippingFee(String(json.settings.baseShippingFee));
      }
    }
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
    if (cRes.ok) setCategories((await cRes.json()).categories || []);
  };

  useEffect(() => {
    if (user?.role === "ADMIN") loadAdmin();
  }, [user]);

  const toggleFarmerVerify = async (farmerProfileId: string, current: boolean) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "VERIFY_FARMER",
        farmerProfileId,
        isVerifiedFarmer: !current,
      }),
    });
    if (res.ok) {
      showToast("Status verifikasi petani diperbarui.", "success");
      await loadAdmin();
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName }),
    });
    if (res.ok) {
      setNewCatName("");
      showToast("Kategori baru ditambahkan.", "success");
      await loadAdmin();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "UPDATE_SETTINGS",
        commissionPercent: Number(commission),
        baseShippingFee: Number(shippingFee),
      }),
    });
    if (res.ok) {
      showToast("Pengaturan platform disimpan!", "success");
      await loadAdmin();
    }
  };

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Statistik", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "pengguna", label: "Pengguna & Petani", icon: <Users className="w-4 h-4" /> },
    { id: "kategori", label: "Kategori", icon: <Sprout className="w-4 h-4" /> },
    { id: "transaksi", label: "Transaksi & Audit", icon: <Receipt className="w-4 h-4" /> },
    { id: "pengaturan", label: "Pengaturan & API", icon: <Settings className="w-4 h-4" /> },
    { id: "chat", label: "Chat Bantuan", icon: <MessageCircle className="w-4 h-4" /> },
  ];

  return (
    <DashboardShell
      title="Dashboard Administrator"
      subtitle="Pusat kendali ekosistem Ruang Pangan"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {!data ? (
        <div className="p-10 text-center text-sm text-gray-500">Memuat data platform...</div>
      ) : (
        <>
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Pengguna", value: data.stats.totalUsers },
                  { label: "Total Petani Mitra", value: data.stats.totalFarmers },
                  { label: "Total Transaksi", value: data.stats.totalOrders },
                  { label: "Total Omzet Platform", value: formatRupiah(data.stats.totalRevenue) },
                ].map((s) => (
                  <div key={s.label} className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
                    <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                    <p className="font-heading font-bold text-2xl text-[#263238] mt-1">{s.value}</p>
                  </div>
                ))}
              </div>

              <RevenueChart
                title="Pertumbuhan Omzet Bulanan Ekosistem"
                data={[
                  { label: "Jul", value: 12400000 },
                  { label: "Agu", value: 15800000 },
                  { label: "Sep", value: 19200000 },
                  { label: "Okt", value: 24500000, highlight: true },
                  { label: "Nov", value: 22100000 },
                  { label: "Des", value: Math.max(26000000, data.stats.totalRevenue), highlight: true },
                ]}
              />
            </div>
          )}

          {activeTab === "pengguna" && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4">
                <h2 className="font-heading font-bold text-lg">Verifikasi Akun Petani</h2>
                <div className="divide-y divide-[#E0E0E0]/60">
                  {data.farmers.map((f: any) => (
                    <div key={f.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm text-[#263238]">{f.farmName}</p>
                        <p className="text-xs text-gray-500">
                          {f.user.name} ({f.user.email}) &bull; {f.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFarmerVerify(f.id, f.isVerifiedFarmer)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          f.isVerifiedFarmer
                            ? "bg-[#E8F5E9] text-[#2E7D32]"
                            : "bg-[#FFB74D] text-[#263238]"
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{f.isVerifiedFarmer ? "Terverifikasi" : "Verifikasi Petani"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 overflow-x-auto">
                <h2 className="font-heading font-bold text-lg mb-3">Seluruh Pengguna Platform</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E0E0E0] text-gray-500">
                      <th className="py-2.5 pr-4">Nama</th>
                      <th className="py-2.5 pr-4">Email</th>
                      <th className="py-2.5 pr-4">Role</th>
                      <th className="py-2.5 pr-4">Kota</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E0E0E0]/60">
                    {data.users.map((u: any) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-4 font-semibold">{u.name}</td>
                        <td className="py-2.5 pr-4 text-gray-600">{u.email}</td>
                        <td className="py-2.5 pr-4">
                          <span className="px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-semibold">
                            {getRoleLabel(u.role)}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 text-gray-600">{u.city || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "kategori" && (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-5">
              <h2 className="font-heading font-bold text-lg">Manajemen Kategori Produk</h2>
              <form onSubmit={addCategory} className="flex gap-2 max-w-md">
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Nama kategori baru..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold cursor-pointer"
                >
                  Tambah
                </button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {categories.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0]">
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-xs text-gray-500">{c._count?.products || 0} produk</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "transaksi" && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
                <h2 className="font-heading font-bold text-lg">Manajemen Transaksi &amp; Komisi</h2>
                <div className="divide-y divide-[#E0E0E0]/60 text-xs">
                  {orders.map((o) => (
                    <div key={o.id} className="py-3 flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm">{o.orderNumber}</span>
                        <span className="text-gray-500 ml-2">({o.buyer?.name})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span>Total: {formatRupiah(o.totalAmount)}</span>
                        <span className="text-[#2E7D32] font-semibold">
                          Komisi: {formatRupiah(o.platformFee)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-bold">
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
                <h3 className="font-heading font-bold text-base">Audit Log Sistem</h3>
                <div className="divide-y divide-[#E0E0E0]/60 text-xs">
                  {data.auditLogs.map((log: any) => (
                    <div key={log.id} className="py-2 flex justify-between gap-2">
                      <span>
                        <strong>{log.action}</strong> — {log.details}
                      </span>
                      <span className="text-gray-400 shrink-0">
                        {formatDateTimeID(log.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "pengaturan" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-4">
                <h2 className="font-heading font-bold text-lg">Pengaturan Komisi &amp; Ongkir</h2>
                <form onSubmit={saveSettings} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Komisi Platform (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="30"
                      value={commission}
                      onChange={(e) => setCommission(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Ongkos Kirim Dasar (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={shippingFee}
                      onChange={(e) => setShippingFee(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold cursor-pointer"
                  >
                    Simpan Pengaturan
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-4">
                <h2 className="font-heading font-bold text-lg">
                  Status Integrasi API Eksternal (Sandbox)
                </h2>
                <div className="space-y-3 text-xs">
                  {[
                    {
                      name: "Midtrans Payment Gateway",
                      connected: data.integrations.midtrans,
                      env: "MIDTRANS_SERVER_KEY",
                      fallbackActive: false,
                    },
                    {
                      name: "Xendit Payment Gateway",
                      connected: data.integrations.xendit,
                      env: "XENDIT_SECRET_KEY",
                      fallbackActive: false,
                    },
                    {
                      name: "Google Maps Navigasi & Lokasi",
                      connected: data.integrations.googleMaps,
                      env: "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
                      fallbackActive: true,
                    },
                  ].map((intg) => (
                    <div
                      key={intg.name}
                      className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#263238]">{intg.name}</p>
                        <p className="text-gray-500 font-mono text-[11px]">{intg.env}</p>
                      </div>
                      {intg.connected ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-semibold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> API Key Aktif
                        </span>
                      ) : intg.fallbackActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-semibold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Peta Embed Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-semibold shrink-0">
                          <AlertCircle className="w-3.5 h-3.5" /> Belum Terhubung
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "chat" && <ChatPanel />}
        </>
      )}
    </DashboardShell>
  );
}
