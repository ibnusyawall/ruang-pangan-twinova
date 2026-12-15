"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/Providers";
import { getRoleLabel } from "@/lib/format";
import { getDashboardPathForRole } from "@/lib/auth-client";

export default function ProfilePage() {
  const { user, loadingUser, refreshUser, showToast } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setCity(user.city || "");
      setAddress(user.address || "");
      setFarmName(user.farmerProfile?.farmName || "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, city, address, farmName }),
    });
    setSaving(false);
    if (res.ok) {
      await refreshUser();
      showToast("Profil berhasil diperbarui!", "success");
    } else {
      showToast("Gagal memperbarui profil.", "error");
    }
  };

  const handleVerify = async () => {
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      await refreshUser();
      showToast("Email/No. HP berhasil diverifikasi!", "success");
    }
  };

  if (loadingUser) {
    return <div className="p-12 text-center text-sm">Memuat profil...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-2xl border border-[#E0E0E0] text-center space-y-3">
            <p className="font-heading font-semibold">Silakan masuk untuk mengakses profil.</p>
            <Link
              href="/login"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold"
            >
              Masuk
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 space-y-6">
        <Link
          href={getDashboardPathForRole(user.role)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#2E7D32] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dashboard {getRoleLabel(user.role)}</span>
        </Link>

        <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E0E0E0]">
            <div>
              <h1 className="font-heading font-bold text-2xl text-[#263238]">Edit Profil Akun</h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {user.email} &bull; {getRoleLabel(user.role)}
              </p>
            </div>

            {user.isVerified ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Akun Terverifikasi
              </span>
            ) : (
              <button
                type="button"
                onClick={handleVerify}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFB74D] text-[#263238] text-xs font-bold hover:bg-[#ffa726] cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Verifikasi Email / No. HP
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nomor HP</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Kota / Kabupaten</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                />
              </div>
              {user.role === "PETANI" && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Nama Kebun</label>
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Alamat Lengkap</label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256628] disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
