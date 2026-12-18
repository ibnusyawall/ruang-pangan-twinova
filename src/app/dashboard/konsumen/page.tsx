"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ShoppingBag,
  ShoppingCart,
  Package,
  Heart,
  CalendarSync,
  MessageCircle,
  Search,
  Trash2,
  CheckCircle2,
  Truck,
  AlertTriangle,
  Star,
  QrCode,
  User as UserIcon,
  LogOut,
  ChevronRight,
  Home,
} from "lucide-react";
import { DashboardShell, DashboardNavItem } from "@/components/DashboardShell";
import { KonsumenMobileDock } from "@/components/KonsumenMobileDock";
import { HarvestScannerPanel } from "@/components/HarvestScannerPanel";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { StarRatingInput } from "@/components/StarRatingInput";
import { DeliveryRouteMap } from "@/components/DeliveryRouteMap";
import { ChatPanel } from "@/components/ChatPanel";
import { useApp } from "@/components/Providers";
import { formatRupiah, formatDateID } from "@/lib/format";

interface OrderData {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  shippingAddress: string;
  shippingCity: string;
  createdAt: string;
  items: {
    id: string;
    productId: string;
    productName: string;
    quantityKg: number;
    pricePerKg: number;
    totalPrice: number;
  }[];
  payment?: { method: string; gatewayProvider: string; gatewayStatus: string } | null;
  delivery?: {
    status: string;
    pickupAddress: string;
    dropoffAddress: string;
    distanceKm?: number;
    estimatedMins: number;
    courier?: { name: string; phone?: string | null } | null;
  } | null;
}

interface SubscriptionData {
  id: string;
  packageName: string;
  priceWeekly: number;
  status: string;
  deliveryDay: string;
  address: string;
  nextDelivery: string;
}

function KonsumenDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loadingUser, cartItems, cartCount, refreshCart, logout, showToast } = useApp();

  const initialTab = searchParams.get("tab") || "katalog";
  const initialPeer = searchParams.get("peer") || undefined;
  const [activeTab, setActiveTab] = useState(initialTab);

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [favorites, setFavorites] = useState<{ id: string; product: ProductCardData }[]>([]);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionData[]>([]);
  const [q, setQ] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("semua");

  // Checkout state
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Jakarta Selatan");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [notes, setNotes] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  // Subscription state
  const [subDay, setSubDay] = useState("Senin Pagi");
  const [subAddress, setSubAddress] = useState("");

  // Optional inline star rating state for completed order items
  const [ratingTargetItemId, setRatingTargetItemId] = useState<string | null>(null);
  const [quickStars, setQuickStars] = useState(5);
  const [quickComment, setQuickComment] = useState("");
  const [ratedItemIds, setRatedItemIds] = useState<Record<string, number>>({});
  const [submittingQuickRate, setSubmittingQuickRate] = useState(false);
  const [mapOrderId, setMapOrderId] = useState<string | null>(null);

  const submitOptionalOrderRating = async (orderItemId: string, productId: string) => {
    setSubmittingQuickRate(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        rating: quickStars,
        comment: quickComment.trim(),
      }),
    });
    setSubmittingQuickRate(false);
    if (res.ok) {
      setRatedItemIds((prev) => ({ ...prev, [orderItemId]: quickStars }));
      setRatingTargetItemId(null);
      setQuickComment("");
      showToast("Terima kasih atas penilaian bintang Anda!", "success");
    } else {
      showToast("Gagal menyimpan penilaian.", "error");
    }
  };

  useEffect(() => {
    if (!loadingUser && !user) {
      router.push("/login");
    }
  }, [loadingUser, user, router]);

  useEffect(() => {
    if (user) {
      setAddress(user.address || "Jl. Cipete Raya No. 18");
      setCity(user.city || "Jakarta Selatan");
      setSubAddress(user.address || "Jl. Cipete Raya No. 18, Jakarta Selatan");
    }
  }, [user]);

  const loadData = async () => {
    const [pRes, fRes, oRes, sRes] = await Promise.all([
      fetch(`/api/products?q=${encodeURIComponent(q)}&category=${categoryFilter}`),
      fetch("/api/favorites"),
      fetch("/api/orders"),
      fetch("/api/subscriptions"),
    ]);
    if (pRes.ok) setProducts((await pRes.json()).products || []);
    if (fRes.ok) setFavorites((await fRes.json()).favorites || []);
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
    if (sRes.ok) setSubscriptions((await sRes.json()).subscriptions || []);
  };

  useEffect(() => {
    if (user) loadData();
  }, [user, q, categoryFilter]);

  const updateCartQty = async (itemId: string, quantity: number) => {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    await refreshCart();
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingOut(true);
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
    setCheckingOut(false);
    if (!res.ok) {
      showToast(data.error || "Checkout gagal.", "error");
      return;
    }
    await refreshCart();
    await loadData();
    showToast(data.message || "Pesanan berhasil dibuat!", "success");
    setActiveTab("pesanan");
  };

  const confirmOrderDone = async (orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "KONFIRMASI_SELESAI" }),
    });
    if (res.ok) {
      showToast("Pesanan dikonfirmasi selesai. Terima kasih!", "success");
      await loadData();
    }
  };

  const toggleFav = async (productId: string) => {
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    await loadData();
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        packageName: "Paket Sayur Dapur",
        priceWeekly: 50000,
        deliveryDay: subDay,
        address: subAddress,
      }),
    });
    if (res.ok) {
      showToast("Langganan Paket Sayur Dapur aktif!", "success");
      await loadData();
    }
  };

  const updateSubStatus = async (id: string, status: string) => {
    await fetch("/api/subscriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.pricePerKg * item.quantity, 0);
  const shippingFee = cartItems.length > 0 ? 12000 : 0;

  const navItems: DashboardNavItem[] = [
    { id: "katalog", label: "Belanja", icon: <ShoppingBag className="w-4 h-4" /> },
    { id: "scan", label: "Scan Panen", icon: <QrCode className="w-4 h-4" /> },
    { id: "keranjang", label: "Keranjang", icon: <ShoppingCart className="w-4 h-4" />, badge: cartCount },
    { id: "pesanan", label: "Riwayat", icon: <Package className="w-4 h-4" />, badge: orders.length },
    { id: "langganan", label: "Langganan", icon: <CalendarSync className="w-4 h-4" /> },
    { id: "favorit", label: "Favorit", icon: <Heart className="w-4 h-4" /> },
    { id: "chat", label: "Chat Petani", icon: <MessageCircle className="w-4 h-4" /> },
  ];

  const favIds = new Set(favorites.map((f) => f.product.id));

  return (
    <DashboardShell
      title="Dashboard Konsumen"
      subtitle="Belanja hasil tani segar langsung dari kebun petani lokal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      customMobileNav={
        <KonsumenMobileDock
          activeTab={activeTab}
          onTabChange={setActiveTab}
          cartCount={cartCount}
          ordersCount={orders.length}
        />
      }
    >
      {/* Mobile Quick Feature Pills so Langganan, Favorit & Chat remain 1-tap accessible */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
        {[
          { id: "katalog", label: "Belanja Segar" },
          { id: "langganan", label: "Langganan 50rb" },
          { id: "favorit", label: `Favorit (${favorites.length})` },
          { id: "chat", label: "Chat Petani" },
        ].map((pill) => {
          const active = activeTab === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setActiveTab(pill.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-[#245C38] text-white shadow-2xs"
                  : "bg-white border border-[#E3E8E2] text-[#252A25]"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
      {activeTab === "katalog" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E3E8E2] p-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#245C38] shrink-0" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari sayuran, buah, beras, organik..."
                className="flex-1 min-w-0 bg-transparent text-sm outline-none"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-11 px-4 rounded-xl border border-[#E3E8E2] text-sm bg-[#FFFDF5] focus:border-[#245C38] outline-none"
            >
              <option value="semua">Semua Kategori</option>
              <option value="sayuran">Sayuran</option>
              <option value="buah-buahan">Buah-buahan</option>
              <option value="organik">Organik</option>
              <option value="hidroponik">Hidroponik</option>
              <option value="hasil-pertanian-lainnya">Hasil Pertanian Lainnya</option>
            </select>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isFavorited={favIds.has(p.id)}
                onToggleFavorite={toggleFav}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === "keranjang" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4">
            <h2 className="font-heading font-bold text-lg">Keranjang Belanja ({cartCount} item)</h2>
            {cartItems.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-gray-500">Keranjang Anda masih kosong.</p>
                <button
                  type="button"
                  onClick={() => setActiveTab("katalog")}
                  className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold cursor-pointer"
                >
                  Jelajahi Produk
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E0E0E0]">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-[#263238] truncate">
                        {item.product.name}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {item.product.farmer.farmName} &bull;{" "}
                        {formatRupiah(item.product.pricePerKg)}/kg
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center border border-[#E0E0E0] rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          className="px-2.5 py-1 text-sm font-bold hover:bg-gray-100 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-3 text-xs font-semibold">{item.quantity} kg</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          className="px-2.5 py-1 text-sm font-bold hover:bg-gray-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 0)}
                        aria-label="Hapus item"
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4 h-fit">
            <h2 className="font-heading font-bold text-lg">Checkout &amp; Pengiriman</h2>
            <form onSubmit={handleCheckout} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Alamat Pengiriman</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Kota Tujuan</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Metode Pembayaran</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm bg-white"
                >
                  <option value="QRIS">QRIS (Midtrans Sandbox)</option>
                  <option value="TRANSFER_BANK">Transfer Bank Virtual Account</option>
                  <option value="EWALLET">E-Wallet (GoPay / OVO / DANA)</option>
                  <option value="XENDIT_SANDBOX">Xendit Payment Gateway (Sandbox)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Catatan untuk Petani</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Opsional..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal Produk</span>
                  <span className="font-semibold">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ongkos Kirim GOPANG</span>
                  <span className="font-semibold">{formatRupiah(shippingFee)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E0E0E0] text-base font-bold text-[#2E7D32]">
                  <span>Total Bayar</span>
                  <span>{formatRupiah(subtotal + shippingFee)}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Pembayaran menggunakan Mode Sandbox. Jika kredensial Midtrans/Xendit belum diisi,
                  pesanan tercatat dengan status menunggu konfirmasi gateway.
                </span>
              </div>

              <button
                type="submit"
                disabled={checkingOut || cartItems.length === 0}
                className="w-full py-3 rounded-xl bg-[#2E7D32] text-white font-semibold text-sm hover:bg-[#256628] disabled:opacity-50 cursor-pointer"
              >
                {checkingOut ? "Membuat Pesanan..." : "Buat Pesanan Sekarang"}
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "pesanan" && (
        <div className="space-y-4">
          <h2 className="font-heading font-bold text-lg">Riwayat &amp; Pelacakan Pesanan</h2>
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-10 text-center text-sm text-gray-500">
              Belum ada pesanan.
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E0E0E0]">
                  <div>
                    <span className="font-heading font-bold text-sm text-[#263238]">
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs text-gray-500 ml-3">{formatDateID(ord.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {ord.payment && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold">
                        Gateway: {ord.payment.gatewayStatus.replace(/_/g, " ")}
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold">
                      {ord.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  {ord.items.map((it) => (
                    <div key={it.id} className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {it.productName} ({it.quantityKg} kg)
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">{formatRupiah(it.totalPrice)}</span>
                          {ord.status === "SELESAI" && (
                            ratedItemIds[it.id] ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-1 rounded-full">
                                <Star className="w-3.5 h-3.5 text-[#FFB74D] fill-[#FFB74D]" />
                                {ratedItemIds[it.id]}/5
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setRatingTargetItemId(
                                    ratingTargetItemId === it.id ? null : it.id
                                  );
                                  setQuickStars(5);
                                  setQuickComment("");
                                }}
                                className="px-2.5 py-1 rounded-lg border border-[#E0E0E0] hover:border-[#2E7D32] text-xs font-medium text-[#263238] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 text-[#FFB74D] fill-[#FFB74D]" />
                                <span>Beri Bintang (Opsional)</span>
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {ratingTargetItemId === it.id && (
                        <div className="p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-3">
                          <StarRatingInput
                            value={quickStars}
                            onChange={setQuickStars}
                            label={`Penilaian untuk ${it.productName} (Opsional)`}
                            sizeRem={1.85}
                          />
                          <input
                            type="text"
                            value={quickComment}
                            onChange={(e) => setQuickComment(e.target.value)}
                            placeholder="Catatan singkat (opsional, boleh dikosongkan)..."
                            className="w-full px-3 py-2 rounded-xl border border-[#E0E0E0] bg-white text-xs"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setRatingTargetItemId(null)}
                              className="px-3 py-1.5 rounded-xl border border-[#E0E0E0] bg-white text-xs font-medium text-gray-600 cursor-pointer"
                            >
                              Lewati
                            </button>
                            <button
                              type="button"
                              disabled={submittingQuickRate}
                              onClick={() => submitOptionalOrderRating(it.id, it.productId)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628] disabled:opacity-50 cursor-pointer"
                            >
                              {submittingQuickRate ? "Menyimpan..." : "Simpan Bintang"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {ord.delivery && (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-[#2E7D32]" />
                        <span>
                          Status GOPANG:{" "}
                          <strong className="text-[#263238]">
                            {ord.delivery.status.replace(/_/g, " ")}
                          </strong>
                          {ord.delivery.courier && ` (${ord.delivery.courier.name})`}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setMapOrderId(mapOrderId === ord.id ? null : ord.id)
                          }
                          className="px-3 py-1.5 rounded-xl border border-[#E0E0E0] bg-white hover:bg-[#E8F5E9] text-[#2E7D32] font-semibold cursor-pointer"
                        >
                          {mapOrderId === ord.id ? "Tutup Peta" : "Lacak Peta Pengiriman"}
                        </button>
                        {ord.status !== "SELESAI" && ord.status !== "DIBATALKAN" && (
                          <button
                            type="button"
                            onClick={() => confirmOrderDone(ord.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#2E7D32] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Konfirmasi Pesanan Selesai</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {mapOrderId === ord.id && (
                      <DeliveryRouteMap
                        pickupAddress={ord.delivery.pickupAddress}
                        dropoffAddress={ord.delivery.dropoffAddress}
                        deliveryStatus={ord.delivery.status}
                        distanceKm={ord.delivery.distanceKm}
                        estimatedMins={ord.delivery.estimatedMins}
                      />
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "langganan" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-4">
            <span className="px-3 py-1 rounded-full bg-[#FFB74D]/25 text-[#E65100] text-xs font-bold">
              Hemat &amp; Praktis
            </span>
            <h2 className="font-heading font-bold text-xl text-[#263238]">
              Paket Sayur Dapur — Rp50.000/Minggu
            </h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              Dapatkan 5 jenis sayuran segar pilihan petani (bayam, pakcoy, tomat, wortel, cabai)
              yang diantar rutin setiap minggu langsung ke dapur Anda.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Jadwal Pengiriman</label>
                <select
                  value={subDay}
                  onChange={(e) => setSubDay(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white"
                >
                  <option value="Senin Pagi">Senin Pagi (07.00 - 10.00)</option>
                  <option value="Rabu Pagi">Rabu Pagi (07.00 - 10.00)</option>
                  <option value="Sabtu Pagi">Sabtu Pagi (07.00 - 10.00)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Alamat Pengiriman</label>
                <input
                  type="text"
                  required
                  value={subAddress}
                  onChange={(e) => setSubAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold cursor-pointer"
              >
                Aktifkan Langganan Mingguan
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-heading font-bold text-lg">Langganan Aktif Saya</h3>
            {subscriptions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E0E0E0] p-8 text-center text-sm text-gray-500">
                Belum ada paket langganan mingguan.
              </div>
            ) : (
              subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white rounded-2xl border border-[#E0E0E0] p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="font-heading font-bold text-base text-[#263238]">
                      {sub.packageName} — {formatRupiah(sub.priceWeekly)}/minggu
                    </div>
                    <p className="text-xs text-gray-500">
                      Jadwal: {sub.deliveryDay} &bull; {sub.address}
                    </p>
                    <p className="text-xs text-[#2E7D32]">
                      Pengiriman berikutnya: {formatDateID(sub.nextDelivery)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold">
                      {sub.status}
                    </span>
                    {sub.status === "AKTIF" ? (
                      <button
                        type="button"
                        onClick={() => updateSubStatus(sub.id, "DIJEDA")}
                        className="px-3 py-1.5 rounded-xl border border-[#E0E0E0] text-xs font-semibold cursor-pointer"
                      >
                        Jeda
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateSubStatus(sub.id, "AKTIF")}
                        className="px-3 py-1.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold cursor-pointer"
                      >
                        Aktifkan
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "favorit" && (
        <div className="space-y-4">
          <h2 className="font-heading font-bold text-lg">Produk Favorit Saya</h2>
          {favorites.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E0E0] p-10 text-center text-sm text-gray-500">
              Belum ada produk favorit.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
              {favorites.map((fav) => (
                <ProductCard
                  key={fav.id}
                  product={fav.product}
                  isFavorited={true}
                  onToggleFavorite={toggleFav}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "chat" && <ChatPanel initialPeerId={initialPeer} />}

      {activeTab === "scan" && (
        <HarvestScannerPanel
          products={products}
          onGoToCart={() => setActiveTab("keranjang")}
        />
      )}

      {activeTab === "profil" && user && (
        <div className="space-y-5 max-w-2xl mx-auto">
          {/* Profile Summary Card */}
          <div className="bg-white rounded-3xl border border-[#E3E8E2] p-5 sm:p-6 flex items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-14 h-14 rounded-2xl bg-[#EAF4E7] text-[#245C38] font-heading font-bold text-xl flex items-center justify-center shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <h2 className="font-heading font-bold text-lg text-[#252A25] truncate">
                  {user.name}
                </h2>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                <p className="text-xs text-[#245C38] font-medium mt-0.5 truncate">
                  {user.city || "Indonesia"}
                </p>
              </div>
            </div>
            <Link
              href="/profile"
              className="px-4 py-2 rounded-full bg-[#EAF4E7] text-[#245C38] text-xs font-bold hover:bg-[#245C38] hover:text-white transition-colors shrink-0"
            >
              Edit Profil
            </Link>
          </div>

          {/* Mobile App Menu Hub */}
          <div className="bg-white rounded-3xl border border-[#E3E8E2] divide-y divide-[#E3E8E2] overflow-hidden shadow-2xs">
            {[
              {
                label: "Langganan Paket Sayur Dapur",
                desc: "Kelola pengiriman sayur rutin Rp50.000/minggu",
                icon: <CalendarSync className="w-5 h-5 text-[#245C38]" />,
                onClick: () => setActiveTab("langganan"),
              },
              {
                label: `Wishlist & Produk Favorit (${favorites.length})`,
                desc: "Daftar hasil panen langganan keluarga Anda",
                icon: <Heart className="w-5 h-5 text-[#245C38]" />,
                onClick: () => setActiveTab("favorit"),
              },
              {
                label: "Chat Langsung dengan Petani",
                desc: "Tanyakan kesegaran & stok kebun hari ini",
                icon: <MessageCircle className="w-5 h-5 text-[#245C38]" />,
                onClick: () => setActiveTab("chat"),
              },
            ].map((menu) => (
              <button
                key={menu.label}
                type="button"
                onClick={menu.onClick}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-[#FFFDF5] text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#EAF4E7] flex items-center justify-center shrink-0">
                    {menu.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading font-semibold text-sm text-[#252A25] truncate">
                      {menu.label}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{menu.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </button>
            ))}

            <Link
              href="/profile"
              className="w-full p-4 flex items-center justify-between gap-3 hover:bg-[#FFFDF5] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#EAF4E7] flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5 text-[#245C38]" />
                </span>
                <div>
                  <p className="font-heading font-semibold text-sm text-[#252A25]">
                    Pengaturan Akun &amp; Alamat
                  </p>
                  <p className="text-xs text-gray-500">Ubah nomor HP, kota, dan alamat rumah</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </Link>

            <Link
              href="/"
              className="w-full p-4 flex items-center justify-between gap-3 hover:bg-[#FFFDF5] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#FFF4DC] flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5 text-[#245C38]" />
                </span>
                <div>
                  <p className="font-heading font-semibold text-sm text-[#252A25]">
                    Kembali ke Beranda Utama
                  </p>
                  <p className="text-xs text-gray-500">Lihat halaman utama publik Ruang Panganku</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </Link>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full py-3.5 rounded-2xl border border-red-200 bg-white text-red-600 text-sm font-semibold hover:bg-red-50 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar dari Akun</span>
          </button>
        </div>
      )}
    </DashboardShell>
  );
}

export default function KonsumenDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Memuat dashboard...</div>}>
      <KonsumenDashboardContent />
    </Suspense>
  );
}
