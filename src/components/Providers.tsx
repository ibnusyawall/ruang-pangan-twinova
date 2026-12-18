"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "ADMIN" | "PETANI" | "KONSUMEN" | "PEMBELI_BISNIS" | "KURIR";
  isVerified: boolean;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  farmerProfile?: {
    id: string;
    farmName: string;
    location: string;
    city: string;
    province: string;
    isVerifiedFarmer: boolean;
    totalRevenue: number;
    ratingAvg: number;
  } | null;
  buyerProfile?: {
    id: string;
    businessName?: string | null;
    businessType?: string | null;
    defaultAddress?: string | null;
    city?: string | null;
  } | null;
  courierProfile?: {
    id: string;
    vehicleType: string;
    plateNumber?: string | null;
    serviceArea?: string | null;
    isAvailable: boolean;
    totalEarnings: number;
  } | null;
}

export interface CartItemClient {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    pricePerKg: number;
    wholesalePrice?: number | null;
    minWholesaleKg: number;
    stockKg: number;
    unit: string;
    farmer: {
      id: string;
      farmName: string;
      city: string;
    };
    images: { url: string; isPrimary: boolean }[];
  };
}

const GUEST_CART_KEY = "rp_guest_cart_v1";
const GUEST_FAV_KEY = "rp_guest_fav_v1";

function readGuestCart(): CartItemClient[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItemClient[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function readGuestFavs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_FAV_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestFavs(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GUEST_FAV_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

interface AppContextValue {
  user: AuthUser | null;
  loadingUser: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cartItems: CartItemClient[];
  cartCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<{ ok: boolean; message: string }>;
  updateCartItemQty: (itemId: string, productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  favoriteIds: string[];
  favoriteCount: number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => Promise<void>;
  toast: { message: string; type: "success" | "error" | "info"; actionHref?: string; actionLabel?: string } | null;
  showToast: (
    message: string,
    type?: "success" | "error" | "info",
    action?: { href: string; label: string }
  ) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [cartItems, setCartItems] = useState<CartItemClient[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    actionHref?: string;
    actionLabel?: string;
  } | null>(null);

  const syncedUserRef = useRef<string | null>(null);

  const showToast = useCallback(
    (
      message: string,
      type: "success" | "error" | "info" = "success",
      action?: { href: string; label: string }
    ) => {
      setToast({
        message,
        type,
        actionHref: action?.href,
        actionLabel: action?.label,
      });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3800);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCartItems(readGuestCart());
      return;
    }
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.items || []);
      } else {
        setCartItems([]);
      }
    } catch {
      setCartItems([]);
    }
  }, [user]);

  const refreshFavorites = useCallback(async () => {
    if (!user) {
      setFavoriteIds(readGuestFavs());
      return;
    }
    try {
      const res = await fetch("/api/favorites", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const ids = (data.favorites || []).map((f: { productId?: string; product?: { id: string } }) =>
          f.productId || f.product?.id || ""
        ).filter(Boolean);
        setFavoriteIds(ids);
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Sync guest cart & guest favorites into database automatically once user logs in or registers
  useEffect(() => {
    if (loadingUser) return;

    const syncAndLoad = async () => {
      if (user && syncedUserRef.current !== user.id) {
        syncedUserRef.current = user.id;
        const guestItems = readGuestCart();
        if (guestItems.length > 0) {
          for (const item of guestItems) {
            await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId: item.productId, quantity: item.quantity }),
            }).catch(() => {});
          }
          writeGuestCart([]);
        }

        const guestFavs = readGuestFavs();
        if (guestFavs.length > 0) {
          const favRes = await fetch("/api/favorites", { cache: "no-store" }).catch(() => null);
          const existingIds = new Set<string>();
          if (favRes && favRes.ok) {
            const d = await favRes.json();
            (d.favorites || []).forEach((f: { product?: { id: string } }) => {
              if (f.product?.id) existingIds.add(f.product.id);
            });
          }
          for (const pid of guestFavs) {
            if (!existingIds.has(pid)) {
              await fetch("/api/favorites", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId: pid }),
              }).catch(() => {});
            }
          }
          writeGuestFavs([]);
        }
      }
      await Promise.all([refreshCart(), refreshFavorites()]);
    };

    syncAndLoad();
  }, [user, loadingUser, refreshCart, refreshFavorites]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    syncedUserRef.current = null;
    setUser(null);
    setCartItems(readGuestCart());
    setFavoriteIds(readGuestFavs());
    showToast("Berhasil keluar dari akun.", "info");
    window.location.href = "/";
  };

  const addToCart = async (productId: string, quantity = 1) => {
    // Guest Shopping Mode: works immediately without requiring login first
    if (!user) {
      try {
        const current = readGuestCart();
        const existingIdx = current.findIndex((i) => i.productId === productId);

        if (existingIdx >= 0) {
          const item = current[existingIdx];
          const nextQty = Math.min(item.product.stockKg, item.quantity + quantity);
          current[existingIdx] = { ...item, quantity: nextQty };
          writeGuestCart(current);
          setCartItems([...current]);
          showToast("Jumlah produk di keranjang diperbarui!", "success", {
            href: "/keranjang",
            label: "Lihat Keranjang",
          });
          return { ok: true, message: "OK" };
        }

        const prodRes = await fetch(`/api/products/${productId}`, { cache: "no-store" });
        if (!prodRes.ok) {
          showToast("Produk tidak ditemukan.", "error");
          return { ok: false, message: "NOT_FOUND" };
        }
        const { product } = await prodRes.json();
        if (!product || product.stockKg < 1) {
          showToast("Stok produk sedang habis.", "error");
          return { ok: false, message: "OUT_OF_STOCK" };
        }

        const newItem: CartItemClient = {
          id: `guest-${product.id}`,
          productId: product.id,
          quantity: Math.min(product.stockKg, Math.max(1, quantity)),
          product: {
            id: product.id,
            name: product.name,
            slug: product.slug,
            pricePerKg: product.pricePerKg,
            wholesalePrice: product.wholesalePrice,
            minWholesaleKg: product.minWholesaleKg || 20,
            stockKg: product.stockKg,
            unit: product.unit || "kg",
            farmer: {
              id: product.farmer?.id || "",
              farmName: product.farmer?.farmName || "Petani Lokal",
              city: product.farmer?.city || "Indonesia",
            },
            images: product.images || [],
          },
        };

        const updated = [...current, newItem];
        writeGuestCart(updated);
        setCartItems(updated);
        showToast(`${product.name} masuk keranjang!`, "success", {
          href: "/keranjang",
          label: "Buka Keranjang",
        });
        return { ok: true, message: "OK" };
      } catch {
        showToast("Gagal menambahkan produk ke keranjang.", "error");
        return { ok: false, message: "ERROR" };
      }
    }

    // Authenticated Mode
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Gagal menambahkan ke keranjang.", "error");
      return { ok: false, message: data.error || "ERROR" };
    }
    await refreshCart();
    showToast("Produk ditambahkan ke keranjang!", "success", {
      href: "/keranjang",
      label: "Buka Keranjang",
    });
    return { ok: true, message: "OK" };
  };

  const updateCartItemQty = async (itemId: string, productId: string, quantity: number) => {
    if (!user) {
      const current = readGuestCart();
      let updated: CartItemClient[];
      if (quantity <= 0) {
        updated = current.filter((i) => i.productId !== productId && i.id !== itemId);
      } else {
        updated = current.map((i) =>
          i.productId === productId || i.id === itemId
            ? { ...i, quantity: Math.min(i.product.stockKg, quantity) }
            : i
        );
      }
      writeGuestCart(updated);
      setCartItems(updated);
      return;
    }

    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    await refreshCart();
  };

  const clearCart = async () => {
    if (!user) {
      writeGuestCart([]);
      setCartItems([]);
      return;
    }
    await fetch("/api/cart", { method: "DELETE" });
    await refreshCart();
  };

  const isFavorite = useCallback(
    (productId: string) => favoriteIds.includes(productId),
    [favoriteIds]
  );

  const toggleFavorite = async (productId: string) => {
    if (!user) {
      const current = readGuestFavs();
      const exists = current.includes(productId);
      const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
      writeGuestFavs(next);
      setFavoriteIds(next);
      showToast(
        exists ? "Dihapus dari daftar favorit." : "Disimpan ke daftar favorit!",
        "info",
        !exists ? { href: "/favorit", label: "Lihat Favorit" } : undefined
      );
      return;
    }

    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      const data = await res.json();
      await refreshFavorites();
      showToast(
        data.favorited ? "Disimpan ke daftar favorit!" : "Dihapus dari daftar favorit.",
        "info",
        data.favorited ? { href: "/favorit", label: "Lihat Favorit" } : undefined
      );
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        refreshUser,
        logout,
        cartItems,
        cartCount,
        refreshCart,
        addToCart,
        updateCartItemQty,
        clearCart,
        favoriteIds,
        favoriteCount: favoriteIds.length,
        isFavorite,
        toggleFavorite,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-medium text-white transition-all flex items-center justify-between gap-3 max-w-md ${
            toast.type === "error"
              ? "bg-red-600"
              : toast.type === "info"
              ? "bg-[#252A25]"
              : "bg-[#245C38]"
          }`}
        >
          <span>{toast.message}</span>
          {toast.actionHref && toast.actionLabel && (
            <Link
              href={toast.actionHref}
              className="px-2.5 py-1 rounded-full bg-[#F4C542] text-[#252A25] text-xs font-bold shrink-0 hover:bg-[#eab933]"
            >
              {toast.actionLabel}
            </Link>
          )}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside Providers");
  }
  return ctx;
}
