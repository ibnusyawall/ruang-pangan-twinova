"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Truck,
  MapPin,
  Navigation,
  Wallet,
  MessageCircle,
  CheckCircle2,
  PackageCheck,
} from "lucide-react";
import { DashboardShell, DashboardNavItem } from "@/components/DashboardShell";
import { DeliveryRouteMap } from "@/components/DeliveryRouteMap";
import { ChatPanel } from "@/components/ChatPanel";
import { useApp } from "@/components/Providers";
import { formatRupiah, formatDateTimeID } from "@/lib/format";

export default function KurirDashboardPage() {
  const router = useRouter();
  const { user, loadingUser, refreshUser, showToast } = useApp();
  const [activeTab, setActiveTab] = useState("tersedia");
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [previewMapOrderId, setPreviewMapOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!loadingUser && (!user || (user.role !== "KURIR" && user.role !== "ADMIN"))) {
      router.push("/login");
    }
  }, [loadingUser, user, router]);

  const loadDeliveries = async () => {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setDeliveries(data.deliveries || []);
    }
  };

  useEffect(() => {
    if (user) loadDeliveries();
  }, [user]);

  const updateDelivery = async (orderId: string, deliveryStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryStatus }),
    });
    if (res.ok) {
      showToast(`Status pengiriman: ${deliveryStatus.replace(/_/g, " ")}`, "success");
      await loadDeliveries();
      await refreshUser();
    } else {
      showToast("Gagal memperbarui pengiriman.", "error");
    }
  };

  const toggleAvailability = async () => {
    const next = !user?.courierProfile?.isAvailable;
    await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: next }),
    });
    await refreshUser();
    showToast(next ? "Status: Siap Menerima Pengiriman" : "Status: Sedang Istirahat", "info");
  };

  const available = deliveries.filter((d) => d.status === "MENUNGGU_KURIR");
  const active = deliveries.filter(
    (d) =>
      d.courierId === user?.id &&
      ["KURIR_DITUGASKAN", "PRODUK_DIAMBIL", "DALAM_PERJALANAN"].includes(d.status)
  );
  const completed = deliveries.filter(
    (d) => d.courierId === user?.id && d.status === "PESANAN_SELESAI"
  );

  const navItems: DashboardNavItem[] = [
    { id: "tersedia", label: "Pengiriman Tersedia", icon: <Truck className="w-4 h-4" />, badge: available.length },
    { id: "aktif", label: "Sedang Diantar", icon: <Navigation className="w-4 h-4" />, badge: active.length },
    { id: "riwayat", label: "Riwayat & Pendapatan", icon: <Wallet className="w-4 h-4" /> },
    { id: "chat", label: "Chat Petani", icon: <MessageCircle className="w-4 h-4" /> },
  ];

  const mapsConfigured = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);

  return (
    <DashboardShell
      title="Dashboard Mitra GOPANG"
      subtitle={`Layanan Kurir GOPANG • ${user?.courierProfile?.vehicleType || "Armada"} • ${
        user?.courierProfile?.serviceArea || "Area Layanan"
      }`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <div className="mb-6 bg-white rounded-2xl border border-[#E0E0E0] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </span>
          <div>
            <p className="font-heading font-bold text-sm text-[#263238]">
              Status Ketersediaan Mitra GOPANG
            </p>
            <p className="text-xs text-gray-500">
              {user?.courierProfile?.isAvailable ? "Aktif menerima order" : "Tidak aktif"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleAvailability}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            user?.courierProfile?.isAvailable
              ? "bg-[#2E7D32] text-white"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          {user?.courierProfile?.isAvailable ? "Online (Siap Antar)" : "Offline"}
        </button>
      </div>

      {activeTab === "tersedia" && (
        <div className="space-y-4">
          <h2 className="font-heading font-bold text-lg">Pesanan Pengiriman Tersedia</h2>
          {available.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-10 text-center text-sm text-gray-500">
              Belum ada pesanan baru yang menunggu kurir GOPANG.
            </div>
          ) : (
            available.map((del) => (
              <div key={del.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-heading font-bold text-sm">{del.order.orderNumber}</span>
                  <span className="text-sm font-bold text-[#2E7D32]">
                    Ongkos: {formatRupiah(del.courierFee)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0]">
                    <p className="font-semibold text-gray-500 mb-1">Lokasi Pengambilan (Petani)</p>
                    <p className="text-[#263238] flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#2E7D32] shrink-0 mt-0.5" />
                      {del.pickupAddress}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0]">
                    <p className="font-semibold text-gray-500 mb-1">Lokasi Tujuan (Pembeli)</p>
                    <p className="text-[#263238] flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FFB74D] shrink-0 mt-0.5" />
                      {del.dropoffAddress}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateDelivery(del.orderId, "KURIR_DITUGASKAN")}
                    className="px-5 py-2.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628] cursor-pointer"
                  >
                    Terima Pengiriman
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewMapOrderId(previewMapOrderId === del.orderId ? null : del.orderId)
                    }
                    className="px-4 py-2.5 rounded-xl border border-[#E0E0E0] bg-white hover:bg-[#FAFAFA] text-xs font-semibold text-[#263238] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#2E7D32]" />
                    <span>
                      {previewMapOrderId === del.orderId ? "Sembunyikan Peta" : "Lihat Peta Lokasi"}
                    </span>
                  </button>
                </div>

                {previewMapOrderId === del.orderId && (
                  <DeliveryRouteMap
                    pickupAddress={del.pickupAddress}
                    dropoffAddress={del.dropoffAddress}
                    deliveryStatus={del.status}
                    distanceKm={del.distanceKm}
                    estimatedMins={del.estimatedMins}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "aktif" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading font-bold text-lg">Pengiriman Sedang Berjalan</h2>
            <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
              {mapsConfigured
                ? "Google Maps Directions API Aktif"
                : "Peta Interaktif Google Maps Embed Aktif"}
            </span>
          </div>
          {active.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-10 text-center text-sm text-gray-500">
              Tidak ada pengiriman aktif saat ini.
            </div>
          ) : (
            active.map((del) => (
              <div key={del.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-heading font-bold text-base">{del.order.orderNumber}</span>
                    <span className="ml-2 px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold">
                      {del.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
                      del.pickupAddress
                    )}&destination=${encodeURIComponent(del.dropoffAddress)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl border border-[#2E7D32] text-[#2E7D32] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Buka Peta Navigasi</span>
                  </a>
                </div>

                <div className="text-xs text-gray-600 space-y-1">
                  <p>
                    <strong>Ambil:</strong> {del.pickupAddress}
                  </p>
                  <p>
                    <strong>Antar ke:</strong> {del.dropoffAddress} ({del.order.buyer?.name})
                  </p>
                </div>

                <DeliveryRouteMap
                  pickupAddress={del.pickupAddress}
                  dropoffAddress={del.dropoffAddress}
                  deliveryStatus={del.status}
                  distanceKm={del.distanceKm}
                  estimatedMins={del.estimatedMins}
                />

                <div className="flex flex-wrap gap-2">
                  {del.status === "KURIR_DITUGASKAN" && (
                    <button
                      type="button"
                      onClick={() => updateDelivery(del.orderId, "PRODUK_DIAMBIL")}
                      className="px-4 py-2 rounded-xl bg-[#4CAF50] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>Produk Sudah Diambil</span>
                    </button>
                  )}
                  {del.status === "PRODUK_DIAMBIL" && (
                    <button
                      type="button"
                      onClick={() => updateDelivery(del.orderId, "DALAM_PERJALANAN")}
                      className="px-4 py-2 rounded-xl bg-[#FFB74D] text-[#263238] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Mulai Perjalanan</span>
                    </button>
                  )}
                  {del.status === "DALAM_PERJALANAN" && (
                    <button
                      type="button"
                      onClick={() => updateDelivery(del.orderId, "PESANAN_SELESAI")}
                      className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Pesanan Selesai Diantar</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "riwayat" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6">
            <p className="text-xs text-gray-500">Total Pendapatan Pengantaran</p>
            <p className="font-heading font-bold text-3xl text-[#2E7D32] mt-1">
              {formatRupiah(user?.courierProfile?.totalEarnings || 0)}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading font-bold text-base">Riwayat Pengantaran Selesai</h3>
            {completed.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-8 text-center text-sm text-gray-500">
                Belum ada pengantaran selesai.
              </div>
            ) : (
              completed.map((del) => (
                <div key={del.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-4 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-sm">{del.order.orderNumber}</p>
                    <p className="text-gray-500">
                      {del.dropoffAddress} &bull;{" "}
                      {del.deliveredAt ? formatDateTimeID(del.deliveredAt) : "-"}
                    </p>
                  </div>
                  <span className="font-bold text-[#2E7D32] text-sm">
                    +{formatRupiah(del.courierFee)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "chat" && <ChatPanel />}
    </DashboardShell>
  );
}
