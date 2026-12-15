"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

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

interface AppContextValue {
  user: AuthUser | null;
  loadingUser: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cartItems: CartItemClient[];
  cartCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<{ ok: boolean; message: string }>;
  toast: { message: string; type: "success" | "error" | "info" } | null;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [cartItems, setCartItems] = useState<CartItemClient[]>([]);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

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
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      refreshCart();
    } else {
      setCartItems([]);
    }
  }, [user, refreshCart]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCartItems([]);
    showToast("Berhasil keluar dari akun.", "info");
    window.location.href = "/";
  };

  const addToCart = async (productId: string, quantity = 1) => {
    if (!user) {
      showToast("Silakan masuk terlebih dahulu untuk menambahkan ke keranjang.", "info");
      return { ok: false, message: "UNAUTHENTICATED" };
    }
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
    showToast("Produk ditambahkan ke keranjang!", "success");
    return { ok: true, message: "OK" };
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
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all flex items-center gap-2 ${
            toast.type === "error"
              ? "bg-red-600"
              : toast.type === "info"
              ? "bg-[#263238]"
              : "bg-[#2E7D32]"
          }`}
        >
          <span>{toast.message}</span>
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
