"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, ArrowRight, ArrowLeft } from "lucide-react";
import { useApp } from "@/components/Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";

const DEMO_ACCOUNTS = [
  { label: "Konsumen", email: "konsumen@ruangpangan.id" },
  { label: "Petani", email: "petani@ruangpangan.id" },
  { label: "Bisnis (UMKM)", email: "bisnis@ruangpangan.id" },
  { label: "Kurir GOPANG", email: "kurir@ruangpangan.id" },
  { label: "Admin", email: "admin@ruangpangan.id" },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : null;

  const { refreshUser, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        setLoading(false);
        return;
      }
      await refreshUser();
      showToast(`Selamat datang, ${data.user.name}!`, "success");
      router.push(safeRedirect || getDashboardPathForRole(data.user.role));
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("Password123!");
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-5">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E3E8E2] text-xs font-semibold text-[#245C38] hover:bg-[#EAF4E7] transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/images/logo-mark.png"
              alt="Logo Ruang Panganku"
              className="w-11 h-11 rounded-2xl object-contain bg-white border border-[#E3E8E2] p-0.5 shadow-sm"
            />
            <span className="font-heading font-bold text-2xl text-[#252A25]">
              RUANG <span className="text-[#245C38]">PANGANKU</span>
            </span>
          </Link>
          <h1 className="font-heading font-bold text-2xl text-[#252A25] mt-5">
            Masuk ke Akun Anda
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {safeRedirect === "/keranjang"
              ? "Masuk untuk melanjutkan checkout — isi keranjang Anda otomatis tersinkronisasi."
              : "Dari Tangan Petani, Langsung ke Dapur Anda."}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#E3E8E2] p-6 sm:p-8 shadow-sm space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#252A25] mb-1.5">
                Alamat Email
              </label>
              <div className="h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#245C38] shrink-0" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="flex-1 min-w-0 bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-semibold text-[#252A25]">
                  Kata Sandi
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#245C38] hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>
              <div className="h-11 px-3.5 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] focus-within:border-[#245C38] focus-within:bg-white flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#245C38] shrink-0" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="flex-1 min-w-0 bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#245C38] text-white font-semibold text-sm hover:bg-[#1b472b] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{loading ? "Memproses..." : "Masuk Sekarang"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Accounts Quick Fill */}
          <div className="pt-4 border-t border-[#E3E8E2] space-y-2.5">
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider text-center">
              Akses Cepat Akun Uji Coba (Password: Password123!)
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="px-2.5 py-1.5 rounded-full bg-[#EAF4E7] text-[#245C38] text-xs font-semibold hover:bg-[#245C38] hover:text-white transition-colors cursor-pointer"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-gray-600">
            Belum memiliki akun?{" "}
            <Link
              href={safeRedirect ? `/register?redirect=${encodeURIComponent(safeRedirect)}` : "/register"}
              className="font-semibold text-[#245C38] hover:underline"
            >
              Daftar Sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Memuat...</div>}>
      <LoginContent />
    </Suspense>
  );
}
