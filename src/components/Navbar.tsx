"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
  Search,
  Heart,
  Bell,
} from "lucide-react";
import { useApp } from "./Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";

const DESKTOP_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#kategori", label: "Kategori" },
  { href: "/produk", label: "Belanja" },
  { href: "/#tentang", label: "Tentang Kami" },
  { href: "/mitra-petani", label: "Untuk Petani" },
  { href: "/kontak", label: "Kontak" },
];

const MOBILE_DRAWER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/produk", label: "Belanja & Katalog" },
  { href: "/harga-pasar", label: "Harga Pasar Harian" },
  { href: "/mitra-petani", label: "Daftar Petani Mitra" },
  { href: "/mitra-gopang", label: "Gabung Mitra GOPANG" },
  { href: "/komunitas", label: "Komunitas & Edukasi" },
  { href: "/kontak", label: "Kontak & Bantuan" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/produk?q=${encodeURIComponent(trimmed)}` : "/produk");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3E8E2] shadow-[0_2px_12px_rgba(36,92,56,0.04)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-[72px] gap-2 lg:gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
            <img
              src="/images/logo-mark.png"
              alt="Logo Ruang Panganku"
              className="w-8 h-8 md:w-10 md:h-10 rounded-xl object-contain bg-white border border-[#E3E8E2] p-0.5 shadow-xs group-hover:scale-105 transition-transform"
            />
            <div className="leading-tight">
              <span className="font-heading font-bold text-sm sm:text-base md:text-lg text-[#252A25] tracking-tight block">
                RUANG <span className="text-[#245C38]">PANGANKU</span>
              </span>
              <span className="text-[10px] text-[#4CAF50] font-medium hidden sm:block">
                Fresh Organic Farm-to-Table
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-0.5">
            {DESKTOP_NAV_LINKS.map((item) => {
              const isActive =
                item.href === pathname ||
                (item.href === "/produk" && pathname.startsWith("/produk"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#EAF4E7] text-[#245C38] font-semibold"
                      : "text-[#252A25]/80 hover:text-[#245C38] hover:bg-[#EAF4E7]/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden xl:flex items-center flex-1 max-w-xs relative"
          >
            <Search className="w-4 h-4 text-[#245C38]/70 absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari sayur, buah segar..."
              aria-label="Cari produk pertanian"
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#EAF4E7]/65 border border-transparent focus:border-[#245C38] focus:bg-white text-xs text-[#252A25] placeholder:text-[#252A25]/50 outline-none transition-all"
            />
          </form>

          {/* Right Actions (Adapts for Mobile App-Like Header & Desktop Supermarket Header) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Search Icon */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Cari Produk"
              className="xl:hidden p-2 rounded-full bg-[#EAF4E7]/70 text-[#245C38] hover:bg-[#EAF4E7] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Desktop Wishlist Icon */}
            <Link
              href={user ? "/dashboard/konsumen?tab=favorit" : "/login"}
              aria-label="Wishlist Produk"
              title="Wishlist / Favorit"
              className="hidden md:inline-flex p-2.5 rounded-full bg-[#EAF4E7]/70 text-[#245C38] hover:bg-[#EAF4E7] transition-colors"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            {/* Mobile Notification Icon */}
            <Link
              href={user ? getDashboardPathForRole(user.role) : "/login"}
              aria-label="Notifikasi"
              className="md:hidden p-2 rounded-full bg-[#EAF4E7]/70 text-[#245C38] hover:bg-[#EAF4E7] transition-colors"
            >
              <Bell className="w-4 h-4" />
            </Link>

            {/* Cart Icon with Yellow Accent Badge */}
            <Link
              href={user ? "/dashboard/konsumen?tab=keranjang" : "/login"}
              aria-label="Keranjang Belanja"
              className="relative p-2 md:p-2.5 rounded-full bg-[#EAF4E7] text-[#245C38] hover:bg-[#245C38] hover:text-white transition-colors"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#F4C542] text-[#252A25] text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Desktop Auth / Dashboard */}
            {user ? (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  href={getDashboardPathForRole(user.role)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#245C38] text-white text-xs sm:text-sm font-semibold hover:bg-[#1b472b] transition-colors shadow-xs"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href="/profile"
                  aria-label="Profil Saya"
                  className="p-2 rounded-full border border-[#E3E8E2] text-[#252A25] hover:bg-[#EAF4E7] transition-colors"
                >
                  <UserIcon className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Keluar"
                  className="p-2 rounded-full border border-[#E3E8E2] text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full border border-[#245C38] text-[#245C38] text-xs sm:text-sm font-semibold hover:bg-[#EAF4E7] transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-full bg-[#245C38] text-white text-xs sm:text-sm font-semibold hover:bg-[#1b472b] transition-colors shadow-xs"
                >
                  Daftar
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Menu */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              className="lg:hidden p-2 rounded-full border border-[#E3E8E2] text-[#252A25] hover:bg-[#EAF4E7] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expandable Mobile/Tablet Search Bar */}
        {mobileSearchOpen && (
          <form onSubmit={handleSearchSubmit} className="xl:hidden pb-3 pt-1">
            <div className="relative flex items-center gap-2">
              <Search className="w-4 h-4 text-[#245C38] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sayuran, buah, dan kebutuhanmu..."
                className="w-full pl-10 pr-20 py-2.5 rounded-full bg-[#EAF4E7]/70 border border-[#245C38]/30 focus:bg-white focus:border-[#245C38] text-sm text-[#252A25] outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 px-3.5 py-1.5 rounded-full bg-[#245C38] text-white text-xs font-semibold cursor-pointer"
              >
                Cari
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E3E8E2] bg-white px-4 py-4 space-y-3 shadow-xl">
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
            {MOBILE_DRAWER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  pathname === item.href
                    ? "bg-[#EAF4E7] text-[#245C38] font-semibold"
                    : "text-[#252A25] hover:bg-[#EAF4E7]/60"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#E3E8E2] flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href={getDashboardPathForRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#245C38] text-white text-sm font-semibold text-center"
                >
                  Buka Dashboard ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-red-200 text-red-600 text-sm font-semibold cursor-pointer"
                >
                  Keluar
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-[#245C38] text-[#245C38] text-sm font-semibold text-center"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-[#245C38] text-white text-sm font-semibold text-center"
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
