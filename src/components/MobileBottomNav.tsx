"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingCart, Package, Heart, User } from "lucide-react";
import { useApp } from "./Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, cartCount, favoriteCount } = useApp();

  // Dashboard pages render their own role-specific bottom nav inside DashboardShell
  if (pathname.startsWith("/dashboard")) return null;

  const ordersOrWishlistItem = user
    ? {
        label: "Pesanan",
        href:
          user.role === "KONSUMEN"
            ? "/dashboard/konsumen?tab=pesanan"
            : getDashboardPathForRole(user.role),
        icon: Package,
        badge: 0,
        active: false,
      }
    : {
        label: "Favorit",
        href: "/favorit",
        icon: Heart,
        badge: favoriteCount,
        active: pathname === "/favorit",
      };

  const items = [
    {
      label: "Home",
      href: "/",
      icon: Home,
      badge: 0,
      active: pathname === "/",
    },
    {
      label: "Belanja",
      href: "/produk",
      icon: LayoutGrid,
      badge: 0,
      active: pathname.startsWith("/produk") || pathname === "/paket-sayur",
    },
    {
      label: "Keranjang",
      href: "/keranjang",
      icon: ShoppingCart,
      badge: cartCount,
      active: pathname === "/keranjang",
    },
    ordersOrWishlistItem,
    {
      label: user ? "Profil" : "Masuk",
      href: user ? "/profile" : "/login",
      icon: User,
      badge: 0,
      active: pathname === "/profile" || pathname === "/login",
    },
  ];

  return (
    <nav
      aria-label="Navigasi Aplikasi Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3E8E2] shadow-[0_-4px_20px_rgba(36,92,56,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                item.active ? "text-[#245C38] font-bold" : "text-[#252A25]/60 font-medium"
              }`}
            >
              <span
                className={`relative px-3 py-1 rounded-full transition-colors ${
                  item.active ? "bg-[#EAF4E7]" : ""
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.badge > 0 && (
                  <span className="absolute -top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#F4C542] text-[#252A25] text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
