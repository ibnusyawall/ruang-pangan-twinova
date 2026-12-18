"use client";

import React, { useEffect, useRef, useState } from "react";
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
  Plus,
  ArrowRight,
} from "lucide-react";
import { useApp } from "./Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";
import { formatRupiah } from "@/lib/format";

interface QuickSearchProduct {
  id: string;
  name: string;
  pricePerKg: number;
  unit: string;
  category?: { name: string };
  farmer: { farmName: string; city: string };
  images: { url: string; isPrimary: boolean }[];
}

const DESKTOP_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/produk", label: "Belanja" },
  { href: "/paket-sayur", label: "Paket Dapur" },
  { href: "/harga-pasar", label: "Harga Pasar" },
  { href: "/mitra-petani", label: "Untuk Petani" },
  { href: "/kontak", label: "Kontak" },
];

const MOBILE_DRAWER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/produk", label: "Belanja Semua Produk" },
  { href: "/keranjang", label: "Keranjang Belanja" },
  { href: "/favorit", label: "Wishlist & Favorit" },
  { href: "/paket-sayur", label: "Paket Sayur Dapur Rp50rb" },
  { href: "/harga-pasar", label: "Harga Pasar Harian" },
  { href: "/mitra-petani", label: "Daftar Petani Mitra" },
  { href: "/mitra-gopang", label: "Gabung Mitra GOPANG" },
  { href: "/kontak", label: "Kontak & Bantuan" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, favoriteCount, addToCart, logout } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<QuickSearchProduct[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const hasPageSearch = pathname === "/" || pathname === "/produk";

  // Reset expandable mobile search when navigating
  useEffect(() => {
    setMobileSearchOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  const handleMobileSearchClick = () => {
    if (hasPageSearch) {
      const pageInput = document.getElementById("main-product-search") as HTMLInputElement | null;
      if (pageInput) {
        pageInput.scrollIntoView({ behavior: "smooth", block: "center" });
        pageInput.focus();
        return;
      }
    }
    setMobileSearchOpen((v) => !v);
  };

  // Close live search dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Debounced live product search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setSuggestions((data.products || []).slice(0, 5));
        }
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setDropdownOpen(false);
    setMobileSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/produk?q=${encodeURIComponent(trimmed)}` : "/produk");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3E8E2] shadow-[0_2px_12px_rgba(36,92,56,0.05)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 md:h-[70px] gap-2 lg:gap-4">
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
                  className={`px-3 py-2 rounded-full text-xs xl:text-sm font-medium transition-colors whitespace-nowrap ${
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

          {/* Live Desktop Search Bar (md and up, hidden on /produk which has its own full search bar) */}
          {pathname !== "/produk" && (
          <div ref={searchBoxRef} className="hidden md:block relative flex-1 max-w-xs lg:max-w-sm">
            <form
              onSubmit={handleSearchSubmit}
              className="h-10 pl-3.5 pr-1 rounded-full bg-[#EAF4E7]/65 border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2 transition-all"
            >
              <Search className="w-4 h-4 text-[#245C38] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Cari sayur, buah, organik..."
                aria-label="Cari produk pangan"
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#252A25] placeholder:text-[#252A25]/55 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSuggestions([]);
                  }}
                  aria-label="Hapus pencarian"
                  className="p-1 text-gray-400 hover:text-[#252A25] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="px-3 py-1.5 rounded-full bg-[#245C38] text-white text-xs font-semibold hover:bg-[#1b472b] transition-colors cursor-pointer shrink-0"
              >
                Cari
              </button>
            </form>

            {/* Instant Search Results Popover */}
            {dropdownOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-[#E3E8E2] shadow-2xl overflow-hidden z-50">
                {searching ? (
                  <div className="p-4 text-xs text-gray-500 text-center">Mencari hasil panen...</div>
                ) : suggestions.length === 0 ? (
                  <div className="p-4 text-xs text-gray-500 text-center space-y-2">
                    <p>Tidak ditemukan produk untuk &ldquo;{searchQuery}&rdquo;.</p>
                    <Link
                      href="/produk"
                      onClick={() => setDropdownOpen(false)}
                      className="inline-block text-[#245C38] font-semibold hover:underline"
                    >
                      Lihat semua produk di katalog &rarr;
                    </Link>
                  </div>
                ) : (
                  <div>
                    <div className="divide-y divide-[#E3E8E2]/70 max-h-72 overflow-y-auto">
                      {suggestions.map((prod) => {
                        const img =
                          prod.images?.find((i) => i.isPrimary)?.url ||
                          prod.images?.[0]?.url ||
                          "/images/fresh-harvest-crate.jpg";
                        return (
                          <div
                            key={prod.id}
                            className="p-2.5 hover:bg-[#FFFDF5] flex items-center justify-between gap-2.5"
                          >
                            <Link
                              href={`/produk/${prod.id}`}
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 min-w-0 flex-1"
                            >
                              <img
                                src={img}
                                alt={prod.name}
                                className="w-10 h-10 rounded-xl object-cover bg-[#EAF4E7] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-heading font-semibold text-xs text-[#252A25] truncate">
                                  {prod.name}
                                </p>
                                <p className="text-[11px] text-gray-500 truncate">
                                  {prod.farmer.city} &bull;{" "}
                                  <strong className="text-[#245C38]">
                                    {formatRupiah(prod.pricePerKg)}/{prod.unit}
                                  </strong>
                                </p>
                              </div>
                            </Link>
                            <button
                              type="button"
                              onClick={() => addToCart(prod.id, 1)}
                              title="Tambah ke Keranjang"
                              aria-label={`Tambah ${prod.name} ke keranjang`}
                              className="w-8 h-8 rounded-full bg-[#EAF4E7] text-[#245C38] hover:bg-[#245C38] hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <Link
                      href={`/produk?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setDropdownOpen(false)}
                      className="p-2.5 bg-[#EAF4E7]/70 text-[#245C38] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#EAF4E7] transition-colors"
                    >
                      <span>Lihat semua hasil &ldquo;{searchQuery.trim()}&rdquo;</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Search Button (focuses on-page search on / and /produk, toggles bar elsewhere) */}
            {!hasPageSearch && (
              <button
                type="button"
                onClick={handleMobileSearchClick}
                aria-label="Cari Produk"
                className="md:hidden p-2 rounded-full bg-[#EAF4E7]/80 text-[#245C38] hover:bg-[#EAF4E7] transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {/* Open Wishlist Link (Works WITHOUT Login!) */}
            <Link
              href="/favorit"
              aria-label="Wishlist Produk Favorit"
              title="Wishlist / Favorit"
              className="relative p-2 md:p-2.5 rounded-full bg-[#EAF4E7]/80 text-[#245C38] hover:bg-[#245C38] hover:text-white transition-colors"
            >
              <Heart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              {favoriteCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </Link>

            {/* Open Shopping Cart Link (Works WITHOUT Login!) */}
            <Link
              href="/keranjang"
              aria-label="Keranjang Belanja"
              title="Keranjang Belanja"
              className="relative p-2 md:p-2.5 rounded-full bg-[#EAF4E7] text-[#245C38] hover:bg-[#245C38] hover:text-white transition-colors"
            >
              <ShoppingCart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#F4C542] text-[#252A25] text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth / Dashboard */}
            {user ? (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  href={getDashboardPathForRole(user.role)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#245C38] text-white text-xs font-semibold hover:bg-[#1b472b] transition-colors shadow-xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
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
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-full border border-[#245C38] text-[#245C38] text-xs font-semibold hover:bg-[#EAF4E7] transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-2 rounded-full bg-[#245C38] text-white text-xs font-semibold hover:bg-[#1b472b] transition-colors shadow-xs"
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

        {/* Expandable Mobile Live Search Bar (only on pages without an on-page search bar) */}
        {mobileSearchOpen && !hasPageSearch && (
          <div className="md:hidden pb-3 pt-1 space-y-2">
            <form
              onSubmit={handleSearchSubmit}
              className="h-11 pl-3.5 pr-1.5 rounded-full bg-[#EAF4E7]/75 border border-[#245C38]/30 focus-within:bg-white focus-within:border-[#245C38] flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-[#245C38] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sayuran, buah, dan kebutuhanmu..."
                className="flex-1 min-w-0 bg-transparent text-sm text-[#252A25] outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-[#245C38] text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Cari
              </button>
            </form>

            {searchQuery.trim().length > 0 && suggestions.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E3E8E2] shadow-lg divide-y divide-[#E3E8E2]/60 overflow-hidden">
                {suggestions.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/produk/${prod.id}`}
                    onClick={() => setMobileSearchOpen(false)}
                    className="p-2.5 flex items-center justify-between text-xs hover:bg-[#FFFDF5]"
                  >
                    <span className="font-semibold text-[#252A25] truncate">{prod.name}</span>
                    <span className="font-bold text-[#245C38] shrink-0">
                      {formatRupiah(prod.pricePerKg)}/{prod.unit}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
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
