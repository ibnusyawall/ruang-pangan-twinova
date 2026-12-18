"use client";

import React from "react";
import { Home, Clock, ShoppingBag, User } from "lucide-react";

export function KonsumenMobileDock({
  activeTab,
  onTabChange,
  cartCount,
  ordersCount,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
  cartCount: number;
  ordersCount: number;
}) {
  const isHomeActive = activeTab === "katalog";
  const isHistoryActive = activeTab === "pesanan";
  const isScanActive = activeTab === "scan";
  const isCartActive = activeTab === "keranjang";
  const isProfileActive =
    activeTab === "profil" ||
    activeTab === "langganan" ||
    activeTab === "favorit" ||
    activeTab === "chat";

  return (
    <nav
      aria-label="Navigasi Mobile Dashboard Konsumen"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white rounded-t-[26px] border-t border-[#E3E8E2] shadow-[0_-8px_28px_rgba(36,92,56,0.12)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-[68px] px-2 max-w-lg mx-auto">
        {/* 1. Home (Belanja) */}
        <button
          type="button"
          onClick={() => onTabChange("katalog")}
          aria-current={isHomeActive ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-colors cursor-pointer ${
            isHomeActive ? "text-[#245C38] font-bold" : "text-gray-500 font-medium"
          }`}
        >
          <Home className={`w-5 h-5 ${isHomeActive ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
          <span className="text-[11px] leading-none">Home</span>
        </button>

        {/* 2. History (Riwayat Pesanan) */}
        <button
          type="button"
          onClick={() => onTabChange("pesanan")}
          aria-current={isHistoryActive ? "page" : undefined}
          className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-colors cursor-pointer ${
            isHistoryActive ? "text-[#245C38] font-bold" : "text-gray-500 font-medium"
          }`}
        >
          <span className="relative">
            <Clock className={`w-5 h-5 ${isHistoryActive ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
            {ordersCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#EAF4E7] text-[#245C38] border border-[#245C38]/20 text-[9px] font-bold flex items-center justify-center">
                {ordersCount}
              </span>
            )}
          </span>
          <span className="text-[11px] leading-none">Riwayat</span>
        </button>

        {/* 3. Center Elevated Floating Scan Button ([o]) */}
        <div className="flex items-center justify-center">
          <div className="relative -top-5 p-1.5 rounded-full bg-white shadow-[0_-6px_16px_rgba(36,92,56,0.10)] border border-[#E3E8E2]/80">
            <button
              type="button"
              onClick={() => onTabChange("scan")}
              aria-label="Scan Jejak Panen & Belanja Cepat"
              aria-current={isScanActive ? "page" : undefined}
              className={`w-14 h-14 rounded-full flex items-center justify-center text-white transition-all active:scale-95 cursor-pointer ${
                isScanActive
                  ? "bg-gradient-to-br from-[#245C38] to-[#173d25] ring-4 ring-[#F4C542]/50 shadow-[0_8px_22px_rgba(36,92,56,0.45)]"
                  : "bg-gradient-to-br from-[#388E3C] to-[#245C38] shadow-[0_8px_20px_rgba(36,92,56,0.35)] hover:brightness-105"
              }`}
            >
              {/* Viewfinder + Center Lens SVG matching the reference icon */}
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 8V6a2 2 0 0 1 2-2h2" />
                <path d="M16 4h2a2 2 0 0 1 2 2v2" />
                <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
                <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
                <rect x="8.5" y="9" width="7" height="6" rx="2.5" />
              </svg>
            </button>
          </div>
        </div>

        {/* 4. Keranjang */}
        <button
          type="button"
          onClick={() => onTabChange("keranjang")}
          aria-current={isCartActive ? "page" : undefined}
          className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-colors cursor-pointer ${
            isCartActive ? "text-[#245C38] font-bold" : "text-gray-500 font-medium"
          }`}
        >
          <span className="relative">
            <ShoppingBag className={`w-5 h-5 ${isCartActive ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#F4C542] text-[#252A25] text-[9px] font-bold flex items-center justify-center shadow-2xs">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[11px] leading-none">Keranjang</span>
        </button>

        {/* 5. Profil & Menu Lainnya */}
        <button
          type="button"
          onClick={() => onTabChange("profil")}
          aria-current={isProfileActive ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-colors cursor-pointer ${
            isProfileActive ? "text-[#245C38] font-bold" : "text-gray-500 font-medium"
          }`}
        >
          <User className={`w-5 h-5 ${isProfileActive ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
          <span className="text-[11px] leading-none">Profil</span>
        </button>
      </div>
    </nav>
  );
}
