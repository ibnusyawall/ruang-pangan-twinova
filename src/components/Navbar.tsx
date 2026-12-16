"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sprout,
  ShoppingCart,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useApp } from "./Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";

const NAV_LINKS = [
  { href: "/#beranda", label: "Beranda" },
  { href: "/#tentang", label: "Tentang Kami" },
  { href: "/produk", label: "Jelajahi Produk" },
  { href: "/#gabung-petani", label: "Untuk Petani" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/harga-pasar", label: "Harga Pasar" },
  { href: "/#kontak", label: "Kontak" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, cartCount, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E0E0E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src="/images/logo-mark.png"
              alt="Logo Ruang Pangan"
              className="w-10 h-10 rounded-xl object-contain bg-white border border-[#E0E0E0]/70 p-0.5 shadow-xs group-hover:scale-105 transition-transform"
            />
            <div className="leading-tight">
              <span className="font-heading font-bold text-lg text-[#263238] tracking-tight block">
                RUANG <span className="text-[#2E7D32]">PANGAN</span>
              </span>
              <span className="text-[10px] text-[#4CAF50] font-medium hidden sm:block">
                Dari Tangan Petani ke Dapur Anda
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === pathname ||
                (item.href === "/produk" && pathname.startsWith("/produk"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#E8F5E9] text-[#2E7D32] font-semibold"
                      : "text-[#263238]/80 hover:text-[#2E7D32] hover:bg-[#E8F5E9]/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={user ? "/dashboard/konsumen?tab=keranjang" : "/login"}
              aria-label="Keranjang Belanja"
              className="relative p-2.5 rounded-xl bg-[#E8F5E9]/70 text-[#2E7D32] hover:bg-[#E8F5E9] transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#FFB74D] text-[#263238] text-[11px] font-bold flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={getDashboardPathForRole(user.role)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-medium hover:bg-[#256628] transition-colors shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href="/profile"
                  aria-label="Profil Saya"
                  className="p-2 rounded-xl border border-[#E0E0E0] text-[#263238] hover:bg-[#FAFAFA] transition-colors"
                >
                  <UserIcon className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Keluar"
                  className="p-2 rounded-xl border border-[#E0E0E0] text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl border border-[#2E7D32] text-[#2E7D32] text-sm font-semibold hover:bg-[#E8F5E9] transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256628] transition-colors shadow-sm"
                >
                  Daftar Sekarang
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              className="lg:hidden p-2 rounded-xl border border-[#E0E0E0] text-[#263238] hover:bg-[#FAFAFA]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E0E0E0] bg-white px-4 py-4 space-y-2 shadow-lg">
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#263238] hover:bg-[#E8F5E9] hover:text-[#2E7D32]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#E0E0E0] flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href={getDashboardPathForRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold text-center"
                >
                  Buka Dashboard ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-red-200 text-red-600 text-sm font-semibold"
                >
                  Keluar
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-[#2E7D32] text-[#2E7D32] text-sm font-semibold text-center"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold text-center"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
