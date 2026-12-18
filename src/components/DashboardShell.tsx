"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sprout,
  Bell,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  Home,
  CheckCheck,
  HelpCircle,
} from "lucide-react";
import { useApp } from "./Providers";
import { OnboardingTour } from "./OnboardingTour";
import { getRoleLabel, formatDateTimeID } from "@/lib/format";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export function DashboardShell({
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  customMobileNav,
  children,
}: {
  title: string;
  subtitle?: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  customMobileNav?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const highlightedNavId =
    tourOpen && tourStep >= 1 ? navItems[tourStep - 1]?.id : undefined;

  const handleTourStepChange = (nextStep: number) => {
    setTourStep(nextStep);
    if (nextStep >= 1 && navItems[nextStep - 1]) {
      onTabChange(navItems[nextStep - 1].id);
    } else if (nextStep === 0 && navItems[0]) {
      onTabChange(navItems[0].id);
    }
  };

  const handleTourClose = () => {
    if (user && typeof window !== "undefined") {
      localStorage.setItem(`rp_onboarding_seen_${user.id}`, "true");
      sessionStorage.removeItem("rp_force_onboarding");
    }
    setTourOpen(false);
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      if (typeof window !== "undefined") {
        const forced = sessionStorage.getItem("rp_force_onboarding") === "1";
        const seen = localStorage.getItem(`rp_onboarding_seen_${user.id}`);
        if (forced || !seen) {
          setTourStep(0);
          setTourOpen(true);
          sessionStorage.removeItem("rp_force_onboarding");
        }
      }
    }
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-[#E0E0E0] shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-[#E0E0E0]">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/images/logo-mark.png"
              alt="Logo Ruang Pangan"
              className="w-9 h-9 rounded-xl object-contain bg-white border border-[#E0E0E0]/70 p-0.5"
            />
            <div>
              <span className="font-heading font-bold text-base text-[#263238] block leading-none">
                RUANG <span className="text-[#2E7D32]">PANGAN</span>
              </span>
              <span className="text-[11px] text-[#4CAF50] font-medium">
                {user ? getRoleLabel(user.role) : "Dashboard"}
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Menu Dashboard" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#2E7D32] text-white shadow-xs"
                    : "text-[#263238]/80 hover:bg-[#E8F5E9] hover:text-[#2E7D32]"
                } ${
                  highlightedNavId === item.id
                    ? "ring-2 ring-[#FFB74D] ring-offset-2"
                    : ""
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      active ? "bg-[#FFB74D] text-[#263238]" : "bg-[#E8F5E9] text-[#2E7D32]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E0E0E0] space-y-1">
          <Link
            href="/"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#263238]/80 hover:bg-[#FAFAFA]"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/profile"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#263238]/80 hover:bg-[#FAFAFA]"
          >
            <UserIcon className="w-4 h-4" />
            <span>Edit Profil</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl z-10">
            <div className="p-4 border-b border-[#E0E0E0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/images/logo-mark.png"
                  alt="Logo Ruang Pangan"
                  className="w-8 h-8 rounded-lg object-contain bg-white border border-[#E0E0E0]/70 p-0.5"
                />
                <span className="font-heading font-bold text-sm text-[#263238]">RUANG PANGAN</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup Menu"
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onTabChange(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? "bg-[#2E7D32] text-white"
                        : "text-[#263238]/80 hover:bg-[#E8F5E9]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FFB74D] text-[#263238]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#E0E0E0] space-y-1">
              <Link
                href="/"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#263238]"
              >
                <Home className="w-4 h-4" />
                <span>Beranda Publik</span>
              </Link>
              <Link
                href="/profile"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#263238]"
              >
                <UserIcon className="w-4 h-4" />
                <span>Profil Saya</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-red-600"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-28 lg:pb-8">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E0E0E0] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka Menu"
              className="lg:hidden p-2 rounded-xl border border-[#E0E0E0] text-[#263238]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading font-bold text-lg sm:text-xl text-[#263238] truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-gray-500 truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Onboarding Replay Button */}
            <button
              type="button"
              onClick={() => {
                setTourStep(0);
                setTourOpen(true);
              }}
              title="Panduan Fungsi Menu Dashboard"
              aria-label="Panduan Fungsi Menu Dashboard"
              className="px-3 py-2 rounded-xl border border-[#E0E0E0] text-[#2E7D32] bg-[#E8F5E9]/50 hover:bg-[#E8F5E9] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden md:inline">Panduan</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifikasi"
                className="relative p-2.5 rounded-xl border border-[#E0E0E0] text-[#263238] hover:bg-[#FAFAFA] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFB74D] text-[#263238] text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl border border-[#E0E0E0] shadow-xl z-50 overflow-hidden">
                  <div className="p-3.5 border-b border-[#E0E0E0] flex items-center justify-between">
                    <span className="font-heading font-semibold text-sm">Notifikasi</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs text-[#2E7D32] font-medium inline-flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Tandai dibaca
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E0E0E0]/60">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-gray-500 text-center">Belum ada notifikasi.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs space-y-1 ${
                            n.isRead ? "bg-white" : "bg-[#E8F5E9]/50"
                          }`}
                        >
                          <div className="font-semibold text-[#263238]">{n.title}</div>
                          <p className="text-gray-600 leading-relaxed">{n.message}</p>
                          <div className="text-[10px] text-gray-400">
                            {formatDateTimeID(n.createdAt)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Badge */}
            {user && (
              <Link
                href="/profile"
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-[#E0E0E0] hover:bg-[#FAFAFA] transition-colors"
              >
                <span className="w-7 h-7 rounded-lg bg-[#E8F5E9] text-[#2E7D32] font-bold text-xs flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <span className="text-xs font-semibold text-[#263238] block max-w-32 truncate">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-[#4CAF50] font-medium">
                    {getRoleLabel(user.role)}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      {customMobileNav ? (
        customMobileNav
      ) : (
        <nav
          aria-label="Navigasi Cepat Mobile"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E0E0E0] px-2 py-1.5 flex items-center justify-around shadow-lg"
        >
          {navItems.slice(0, 5).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-medium transition-colors ${
                  active ? "text-[#2E7D32] font-semibold" : "text-gray-500"
                } ${
                  highlightedNavId === item.id ? "ring-2 ring-[#FFB74D]" : ""
                }`}
              >
                <span className="relative">
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#FFB74D] text-[#263238] text-[9px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="truncate max-w-14">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* First-Time & On-Demand Interactive Role Onboarding Tour */}
      {user && (
        <OnboardingTour
          open={tourOpen}
          role={user.role}
          userName={user.name}
          navItems={navItems.map((n) => ({ id: n.id, label: n.label }))}
          stepIndex={tourStep}
          onStepChange={handleTourStepChange}
          onClose={handleTourClose}
        />
      )}
    </div>
  );
}
