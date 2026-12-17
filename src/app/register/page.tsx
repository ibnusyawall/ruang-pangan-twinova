"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sprout, ShoppingBag, Building2, Truck, ArrowRight } from "lucide-react";
import { useApp } from "@/components/Providers";
import { getDashboardPathForRole } from "@/lib/auth-client";

const ROLES = [
  {
    id: "KONSUMEN",
    label: "Konsumen",
    desc: "Belanja sayur & buah segar untuk keluarga",
    icon: <ShoppingBag className="w-5 h-5" />,
  },
  {
    id: "PETANI",
    label: "Petani Mitra",
    desc: "Jual hasil panen langsung tanpa tengkulak",
    icon: <Sprout className="w-5 h-5" />,
  },
  {
    id: "PEMBELI_BISNIS",
    label: "Pembeli Bisnis",
    desc: "UMKM kuliner, restoran, hotel & katering",
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    id: "KURIR",
    label: "Mitra Kurir GOPANG",
    desc: "Antar hasil panen segar bersama GOPANG & dapatkan penghasilan",
    icon: <Truck className="w-5 h-5" />,
  },
];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser, showToast } = useApp();

  const initialRole = searchParams.get("role") || "KONSUMEN";
  const [role, setRole] = useState(
    ROLES.some((r) => r.id === initialRole) ? initialRole : "KONSUMEN"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Bandung");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [vehicleType, setVehicleType] = useState("Motor Box");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
          city,
          address,
          farmName,
          businessName,
          vehicleType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar.");
        setLoading(false);
        return;
      }
      if (typeof window !== "undefined") {
        sessionStorage.setItem("rp_force_onboarding", "1");
      }
      await refreshUser();
      showToast("Pendaftaran berhasil! Selamat bergabung di Ruang Pangan.", "success");
      router.push(getDashboardPathForRole(data.user.role));
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/images/logo-mark.png"
              alt="Logo Ruang Pangan"
              className="w-10 h-10 rounded-xl object-contain bg-white border border-[#E0E0E0]/70 p-0.5"
            />
            <span className="font-heading font-bold text-xl text-[#263238]">
              RUANG <span className="text-[#2E7D32]">PANGAN</span>
            </span>
          </Link>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-4">
            Daftar Akun Ruang Pangan
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Pilih peran Anda dalam ekosistem pertanian digital Indonesia.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 shadow-sm space-y-6">
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Role Picker */}
          <div>
            <span className="block text-xs font-semibold text-[#263238] mb-2">
              Pilih Jenis Akun
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ROLES.map((r) => {
                const selected = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      selected
                        ? "border-[#2E7D32] bg-[#E8F5E9]/70 ring-1 ring-[#2E7D32]"
                        : "border-[#E0E0E0] hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <span
                      className={`p-2 rounded-xl shrink-0 ${
                        selected ? "bg-[#2E7D32] text-white" : "bg-[#E8F5E9] text-[#2E7D32]"
                      }`}
                    >
                      {r.icon}
                    </span>
                    <div>
                      <div className="font-heading font-semibold text-sm text-[#263238]">
                        {r.label}
                      </div>
                      <div className="text-[11px] text-gray-500 leading-snug mt-0.5">{r.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Andi Wijaya"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">
                  Nomor HP / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">Email</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">
                  Kata Sandi (min. 6 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">Kota / Kabupaten</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Contoh: Bandung Barat"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Raya Pertanian No. 10"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
            </div>

            {role === "PETANI" && (
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">
                  Nama Kebun / Kelompok Tani
                </label>
                <input
                  type="text"
                  required
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="Contoh: Kebun Segar Lembang"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
            )}

            {role === "PEMBELI_BISNIS" && (
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">
                  Nama Usaha (UMKM / Restoran / Hotel)
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Contoh: Restoran Nusantara"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
            )}

            {role === "KURIR" && (
              <div>
                <label className="block text-xs font-semibold text-[#263238] mb-1">
                  Jenis Kendaraan Pengiriman
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white"
                >
                  <option value="Motor Box">Motor Box</option>
                  <option value="Mobil Pickup">Mobil Pickup</option>
                  <option value="Mobil Pickup Pendingin">Mobil Pickup Pendingin</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#2E7D32] text-white font-semibold text-sm hover:bg-[#256628] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{loading ? "Mendaftarkan..." : "Buat Akun Sekarang"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-gray-600">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-[#2E7D32] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Memuat formulir...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
