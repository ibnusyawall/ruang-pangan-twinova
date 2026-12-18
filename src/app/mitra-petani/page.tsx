"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  TrendingUp,
  Truck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Wallet,
  ShieldCheck,
  Building2,
  Leaf,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/Providers";

const COMMODITY_FOCUSES = [
  {
    title: "Sayuran Dataran Tinggi & Rendah",
    examples: "Tomat, cabai merah, wortel, kentang, bayam, kangkung, buncis, kubis.",
  },
  {
    title: "Hidroponik & Kebun Modern",
    examples: "Pakcoy NFT, selada romaine, kale, kailan, tomat ceri bebas pestisida.",
  },
  {
    title: "Pertanian Organik & Buah Lokal",
    examples: "Apel Batu, jeruk keprok, alpukat mentega, beras organik, rempah & umbi.",
  },
];

export default function MitraPetaniPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useApp();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [farmName, setFarmName] = useState("");
  const [farmSizeHa, setFarmSizeHa] = useState("1.5");
  const [province, setProvince] = useState("Jawa Barat");
  const [city, setCity] = useState("Bandung Barat");
  const [address, setAddress] = useState("");
  const [bio, setBio] = useState("");
  const [bankName, setBankName] = useState("BRI");
  const [bankAccount, setBankAccount] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
          phone,
          email,
          password,
          role: "PETANI",
          farmName,
          farmSizeHa: farmSizeHa ? Number(farmSizeHa) : undefined,
          province,
          city,
          address,
          bio,
          bankName,
          bankAccount,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal mendaftarkan akun Petani Mitra.");
        setLoading(false);
        return;
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem("rp_force_onboarding", "1");
      }
      await refreshUser();
      showToast("Selamat bergabung sebagai Petani Mitra Ruang Pangan!", "success");
      router.push("/dashboard/petani");
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO & PENJELASAN PROGRAM PETANI MITRA */}
        <section className="relative overflow-hidden bg-[#2E7D32] text-white border-b border-white/15">
          <div className="absolute right-0 top-0 w-96 h-96 bg-[#4CAF50]/35 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-[#FFB74D] text-xs font-bold">
                  <Sprout className="w-4 h-4" />
                  <span>Program Kemitraan Petani &amp; Kelompok Tani Nusantara</span>
                </span>

                <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl leading-tight">
                  Tentukan Sendiri Harga Panen Anda,{" "}
                  <span className="text-[#FFB74D]">Jual Langsung Tanpa Tengkulak.</span>
                </h1>

                <p className="text-sm sm:text-base text-green-50 leading-relaxed max-w-2xl">
                  Halaman ini dikhususkan bagi <strong>Petani, Kebun Hidroponik/Organik,</strong>{" "}
                  dan <strong>Kelompok Tani</strong> yang ingin memasarkan hasil pertanian langsung
                  ke ribuan rumah tangga, UMKM kuliner, katering, restoran, serta hotel di
                  Indonesia.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#form-daftar-petani"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFB74D] text-[#263238] font-bold text-sm hover:bg-[#ffa726] transition-colors shadow-md"
                  >
                    <span>Daftarkan Kebun Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#keunggulan-petani"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/15 text-white font-semibold text-sm hover:bg-white/25 transition-colors border border-white/20"
                  >
                    <span>Pelajari Sistem &amp; Komisi</span>
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15 max-w-lg">
                  <div>
                    <div className="font-heading font-bold text-2xl text-[#FFB74D]">95%</div>
                    <div className="text-xs text-green-100">Hasil Bersih untuk Petani</div>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-2xl text-[#FFB74D]">5%</div>
                    <div className="text-xs text-green-100">Biaya Platform Transparan</div>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-2xl text-[#FFB74D]">GOPANG</div>
                    <div className="text-xs text-green-100">Jemput Langsung ke Kebun</div>
                  </div>
                </div>
              </div>

              {/* Hero Image & Highlight Card */}
              <div className="lg:col-span-5">
                <div className="rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl bg-[#263238] relative">
                  <img
                    src="/images/hero-farmer.jpg"
                    alt="Petani Mitra Ruang Pangan memanen sayuran segar"
                    className="w-full h-72 sm:h-80 object-cover"
                  />
                  <div className="p-5 bg-white text-[#263238] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                        Akses Pasar Ganda (B2C &amp; B2B)
                      </span>
                      <span className="text-gray-500 font-medium">Ritel &amp; Grosir</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Satu akun kebun dapat melayani pembelian eceran keluarga sekaligus negosiasi
                      kontrak pasokan grosir (RFQ) dari restoran &amp; hotel.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. KEUNGGULAN & CARA KERJA PETANI MITRA */}
        <section
          id="keunggulan-petani"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "Kendali Penuh Harga Jual",
                desc: "Anda menentukan sendiri harga eceran per kg dan harga khusus grosir tanpa ditekan tengkulak.",
                icon: <Wallet className="w-5 h-5" />,
              },
              {
                title: "Referensi Harga Pasar Harian",
                desc: "Pantau perbandingan harga tingkat petani vs harga pasar umum setiap hari dari dashboard Anda.",
                icon: <TrendingUp className="w-5 h-5" />,
              },
              {
                title: "Penjemputan Kurir GOPANG",
                desc: "Cukup siapkan dan kemas pesanan di kebun; Mitra Kurir GOPANG yang akan menjemput dan mengantar.",
                icon: <Truck className="w-5 h-5" />,
              },
              {
                title: "Prediksi Permintaan AI",
                desc: "Ketahui komoditas yang sedang banyak dicari pembeli agar rencana tanam dan panen lebih tepat sasaran.",
                icon: <Sparkles className="w-5 h-5" />,
              },
            ].map((adv) => (
              <div
                key={adv.title}
                className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-2.5"
              >
                <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                  {adv.icon}
                </span>
                <h2 className="font-heading font-semibold text-base text-[#263238]">{adv.title}</h2>
                <p className="text-xs text-gray-600 leading-relaxed">{adv.desc}</p>
              </div>
            ))}
          </div>

          {/* 4 Langkah Alur Petani */}
          <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
                Mudah Digunakan dari HP
              </span>
              <h2 className="font-heading font-bold text-2xl text-[#263238] mt-1">
                Alur Berjualan Petani di Ruang Pangan
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  step: "01",
                  title: "Daftarkan Profil Kebun",
                  desc: "Isi nama kebun/kelompok tani, lokasi lahan, serta komoditas unggulan pada formulir di bawah.",
                },
                {
                  step: "02",
                  title: "Unggah Hasil Panen",
                  desc: "Masukkan foto hasil tani, stok tersedia (kg), tanggal panen, harga eceran, dan harga grosir.",
                },
                {
                  step: "03",
                  title: "Terima & Kemas Pesanan",
                  desc: "Saat notifikasi pesanan atau pengajuan grosir (RFQ) masuk, klik Terima lalu kemas hasil panen segar.",
                },
                {
                  step: "04",
                  title: "Serahkan ke GOPANG & Cairkan",
                  desc: "Klik 'Serahkan ke GOPANG' saat kurir menjemput. Rincian pendapatan bersih tercatat otomatis di menu Keuangan.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="p-4 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-2"
                >
                  <span className="inline-block font-heading font-bold text-sm text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-lg">
                    Tahap {s.step}
                  </span>
                  <h3 className="font-heading font-semibold text-sm text-[#263238]">{s.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            {/* Kategori Komoditas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#E0E0E0]">
              {COMMODITY_FOCUSES.map((c) => (
                <div key={c.title} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center shrink-0 mt-0.5">
                    <Leaf className="w-4 h-4" />
                  </span>
                  <div className="text-xs">
                    <p className="font-semibold text-[#263238]">{c.title}</p>
                    <p className="text-gray-500 mt-0.5 leading-relaxed">{c.examples}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. KETENTUAN & FORM PENDAFTARAN KHUSUS PETANI MITRA */}
        <section
          id="form-daftar-petani"
          className="bg-[#E8F5E9]/55 border-t border-[#E0E0E0] py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Ketentuan & Verifikasi Kebun */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading font-bold text-lg text-[#263238]">
                        Komitmen Kualitas Petani Mitra
                      </h2>
                      <p className="text-xs text-gray-500">
                        Untuk menjaga kepercayaan konsumen &amp; mitra bisnis
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3 text-xs sm:text-sm text-[#263238]/85">
                    {[
                      "Merupakan petani produsen langsung, kebun hidroponik/organik, atau pengurus resmi Kelompok Tani / Gapoktan.",
                      "Mencantumkan informasi tanggal panen, ketersediaan stok (kg), dan deskripsi kualitas secara jujur.",
                      "Melakukan penyortiran dasar (bebas busuk/rusak) dan pengemasan bersih sebelum diserahkan ke kurir GOPANG.",
                      "Tim Admin Ruang Pangan akan memberikan lencana 'Petani Terverifikasi' setelah meninjau profil kebun Anda.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Links to Other Registration Pages */}
                <div className="p-5 rounded-2xl bg-white border border-[#E0E0E0] space-y-3 text-xs text-gray-600">
                  <p className="font-semibold text-[#263238]">
                    Ingin Mendaftar dengan Peran Lain?
                  </p>
                  <div className="space-y-2">
                    <Link
                      href="/register"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] hover:border-[#2E7D32] font-semibold text-[#263238]"
                    >
                      <span className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#2E7D32]" />
                        Daftar Pembeli (Konsumen / Bisnis Kuliner)
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2E7D32]" />
                    </Link>
                    <Link
                      href="/mitra-gopang"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0] hover:border-[#2E7D32] font-semibold text-[#263238]"
                    >
                      <span className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-[#2E7D32]" />
                        Daftar Mitra Kurir GOPANG
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2E7D32]" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right: Dedicated Farmer Registration Form */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold mb-2">
                    Formulir Khusus Petani &amp; Kelompok Tani
                  </span>
                  <h2 className="font-heading font-bold text-2xl text-[#263238]">
                    Registrasi Akun Kebun &amp; Petani Mitra
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Lengkapi data pemilik dan lokasi lahan agar pembeli terdekat serta kurir GOPANG
                    mudah terhubung dengan kebun Anda.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Nama Petani / Penanggung Jawab
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Pak Suryono"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Nomor HP / WhatsApp Aktif
                      </label>
                      <input
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="081234567890"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Email Akun
                      </label>
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="kebun@email.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Nama Kebun / Kelompok Tani
                      </label>
                      <input
                        type="text"
                        required
                        value={farmName}
                        onChange={(e) => setFarmName(e.target.value)}
                        placeholder="Contoh: Kelompok Tani Subur Makmur"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Luas Lahan (Hektare)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={farmSizeHa}
                        onChange={(e) => setFarmSizeHa(e.target.value)}
                        placeholder="1.5"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Provinsi Lokasi Kebun
                      </label>
                      <input
                        type="text"
                        required
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        placeholder="Contoh: Jawa Barat"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Kota / Kabupaten Lokasi Kebun
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Contoh: Bandung Barat"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#263238] mb-1">
                      Alamat Lengkap Kebun (Titik Penjemputan GOPANG)
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Contoh: Desa Cikole RT 03/05, Kec. Lembang"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#263238] mb-1">
                      Komoditas Utama &amp; Deskripsi Kebun{" "}
                      <span className="font-normal text-gray-400">(Opsional)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Contoh: Budidaya tomat, cabai keriting, dan pakcoy hidroponik panen setiap pagi..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Bank Pencairan <span className="font-normal text-gray-400">(Opsional)</span>
                      </label>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
                      >
                        <option value="BRI">Bank BRI</option>
                        <option value="Mandiri">Bank Mandiri</option>
                        <option value="BCA">Bank BCA</option>
                        <option value="BNI">Bank BNI</option>
                        <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Nomor Rekening Pencairan{" "}
                        <span className="font-normal text-gray-400">(Opsional)</span>
                      </label>
                      <input
                        type="text"
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        placeholder="Dapat dilengkapi nanti di profil kebun"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-[#2E7D32] text-white font-semibold text-sm hover:bg-[#256628] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Sprout className="w-4 h-4" />
                    <span>
                      {loading ? "Mendaftarkan Kebun..." : "Daftar & Buka Dashboard Petani"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <p className="text-center text-xs text-gray-600">
                  Sudah memiliki akun Petani Mitra?{" "}
                  <Link href="/login" className="font-semibold text-[#2E7D32] hover:underline">
                    Masuk di sini
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
