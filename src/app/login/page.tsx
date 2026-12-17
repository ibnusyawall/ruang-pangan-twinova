"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sprout, Lock, Mail, ArrowRight } from "lucide-react";
import { useApp } from "@/components/Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";

const DEMO_ACCOUNTS = [
  { label: "Petani", email: "petani@ruangpangan.id" },
  { label: "Konsumen", email: "konsumen@ruangpangan.id" },
  { label: "Bisnis (UMKM)", email: "bisnis@ruangpangan.id" },
  { label: "Kurir GOPANG", email: "kurir@ruangpangan.id" },
  { label: "Admin", email: "admin@ruangpangan.id" },
];

export default function LoginPage() {
  const router = useRouter();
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
      router.push(getDashboardPathForRole(data.user.role));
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
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/images/logo-mark.png"
              alt="Logo Ruang Pangan"
              className="w-11 h-11 rounded-2xl object-contain bg-white border border-[#E0E0E0]/70 p-0.5 shadow-sm"
            />
            <span className="font-heading font-bold text-2xl text-[#263238]">
              RUANG <span className="text-[#2E7D32]">PANGAN</span>
            </span>
          </Link>
          <h1 className="font-heading font-bold text-2xl text-[#263238] mt-5">
            Masuk ke Akun Anda
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Dari Tangan Petani, Langsung ke Dapur Anda.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 shadow-sm space-y-6">
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#263238] mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-semibold text-[#263238]">
                  Kata Sandi
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#2E7D32] hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#2E7D32] text-white font-semibold text-sm hover:bg-[#256628] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{loading ? "Memproses..." : "Masuk Sekarang"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Accounts Quick Fill */}
          <div className="pt-4 border-t border-[#E0E0E0] space-y-2.5">
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider text-center">
              Akses Cepat Akun Uji Coba (Password: Password123!)
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold hover:bg-[#2E7D32] hover:text-white transition-colors cursor-pointer"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-gray-600">
            Belum memiliki akun?{" "}
            <Link href="/register" className="font-semibold text-[#2E7D32] hover:underline">
              Daftar Sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
