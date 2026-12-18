"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Truck,
  ShieldCheck,
  Wallet,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Navigation,
  FileCheck2,
  PackageCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/Providers";

const FLEET_TYPES = [
  {
    value: "Motor Box Pangan",
    title: "Motor Box / Rak Pangan",
    capacity: "Kapasitas 5 – 30 kg",
    desc: "Cocok untuk pengantaran pesanan rumah tangga dan Paket Sayur Dapur mingguan dalam kota.",
  },
  {
    value: "Mobil Pickup",
    title: "Mobil Pickup Terbuka / Terpal",
    capacity: "Kapasitas 50 – 500 kg",
    desc: "Ideal untuk menjemput panen dari sentra petani ke UMKM kuliner, katering, dan toko pangan.",
  },
  {
    value: "Mobil Pickup Pendingin",
    title: "Mobil Box / Pickup Pendingin",
    capacity: "Kapasitas 100 – 1.000 kg",
    desc: "Khusus komoditas hidroponik, organik, buah segar, serta pasokan standar restoran & hotel.",
  },
];

const SERVICE_AREAS = [
  "Bandung Raya & Lembang",
  "Jabodetabek (Jakarta, Bogor, Depok, Tangerang, Bekasi)",
  "Malang Raya & Kota Batu",
  "Koridor Antarkota (Lembang – Jabodetabek)",
  "Area Lainnya",
];

export default function MitraGopangPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useApp();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [vehicleType, setVehicleType] = useState(FLEET_TYPES[0].value);
  const [plateNumber, setPlateNumber] = useState("");
  const [serviceArea, setServiceArea] = useState(SERVICE_AREAS[0]);
  const [city, setCity] = useState("Bandung");
  const [address, setAddress] = useState("");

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
          role: "KURIR",
          vehicleType,
          plateNumber,
          serviceArea,
          city,
          address,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal mendaftarkan akun Mitra GOPANG.");
        setLoading(false);
        return;
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem("rp_force_onboarding", "1");
      }
      await refreshUser();
      showToast("Selamat bergabung sebagai Mitra Kurir GOPANG!", "success");
      router.push("/dashboard/kurir");
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO & APA ITU GOPANG */}
        <section className="relative overflow-hidden bg-[#263238] text-white border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#2E7D32_0%,transparent_55%)] opacity-60 pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#4CAF50]/20 border border-[#4CAF50]/40 text-[#FFB74D] text-xs font-bold">
                  <Truck className="w-4 h-4" />
                  <span>GOPANG (Go + Pangan) &bull; Mitra Logistik Resmi Ruang Pangan</span>
                </span>

                <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl leading-tight">
                  Antarkan Panen Segar Petani Lokal,{" "}
                  <span className="text-[#4CAF50]">Dapatkan Penghasilan Transparan.</span>
                </h1>

                <p className="text-sm sm:text-base text-gray-200 leading-relaxed max-w-2xl">
                  <strong>GOPANG</strong> adalah jaringan mitra kurir khusus komoditas pertanian di
                  ekosistem Ruang Pangan. Berbeda dengan kurir paket biasa, Mitra GOPANG menjemput
                  sayur, buah, dan bahan pangan segar langsung dari kebun petani untuk diantarkan ke
                  dapur keluarga, UMKM kuliner, restoran, dan hotel di hari yang sama.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#form-daftar-gopang"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFB74D] text-[#263238] font-bold text-sm hover:bg-[#ffa726] transition-colors shadow-md"
                  >
                    <span>Daftar Mitra GOPANG Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#cara-kerja-gopang"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-colors border border-white/15"
                  >
                    <span>Pelajari Cara Kerja</span>
                  </a>
                </div>
              </div>

              {/* Right Highlights Summary Card */}
              <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-3xl border border-white/15 p-6 sm:p-7 space-y-4">
                <h2 className="font-heading font-bold text-lg text-white">
                  Mengapa Menjadi Mitra GOPANG?
                </h2>
                <div className="space-y-3.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#4CAF50]/25 text-[#FFB74D] flex items-center justify-center shrink-0">
                      <Wallet className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-semibold text-white">100% Ongkos Kirim Transparan</p>
                      <p className="text-xs text-gray-300 mt-0.5">
                        Nominal ongkos antar langsung terlihat sebelum Anda menerima order dan
                        otomatis tercatat di saldo pendapatan begitu pesanan selesai.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#4CAF50]/25 text-[#FFB74D] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-semibold text-white">Waktu Kerja Fleksibel</p>
                      <p className="text-xs text-gray-300 mt-0.5">
                        Atur sendiri jam aktif Anda lewat tombol <em>Online / Offline</em> di
                        Dashboard Mitra GOPANG.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#4CAF50]/25 text-[#FFB74D] flex items-center justify-center shrink-0">
                      <Navigation className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-semibold text-white">Peta Rute &amp; Chat Terintegrasi</p>
                      <p className="text-xs text-gray-300 mt-0.5">
                        Dilengkapi peta interaktif titik jemput kebun petani dan titik antar pembeli
                        serta fitur chat langsung.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CARA KERJA & JENIS ARMADA */}
        <section id="cara-kerja-gopang" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          <div>
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2E7D32]">
                Alur Operasional Mitra
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
                Bagaimana Cara Kerja Kurir GOPANG?
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Empat tahapan sederhana dari menerima tugas hingga ongkos kirim masuk ke akun Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: "01",
                  title: "Aktifkan Status Online",
                  desc: "Masuk ke Dashboard Mitra GOPANG dan nyalakan status 'Online (Siap Antar)' saat Anda siap menerima pengiriman.",
                },
                {
                  step: "02",
                  title: "Pilih & Terima Order",
                  desc: "Tinjau lokasi kebun petani, alamat pembeli, peta lokasi, dan besaran ongkos kirim sebelum menekan 'Terima Pengiriman'.",
                },
                {
                  step: "03",
                  title: "Jemput Panen di Petani",
                  desc: "Ambil hasil panen yang sudah dikemas rapi oleh petani mitra, lalu perbarui status menjadi 'Produk Diambil' & 'Dalam Perjalanan'.",
                },
                {
                  step: "04",
                  title: "Serahkan & Terima Hasil",
                  desc: "Antarkan pesanan ke pembeli, klik 'Pesanan Selesai Diantar', dan ongkos kirim langsung masuk ke total pendapatan Anda.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-2.5"
                >
                  <span className="inline-block font-heading font-bold text-lg text-[#2E7D32] bg-[#E8F5E9] px-3 py-1 rounded-xl">
                    Langkah {s.step}
                  </span>
                  <h3 className="font-heading font-semibold text-base text-[#263238]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pilihan Armada */}
          <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
                Kategori Kendaraan
              </span>
              <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#263238] mt-1">
                Jenis Armada yang Dapat Mendaftar di GOPANG
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FLEET_TYPES.map((fleet) => (
                <div
                  key={fleet.value}
                  className="p-5 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                      <PackageCheck className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-[#E0E0E0] text-[#2E7D32]">
                      {fleet.capacity}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-[#263238] pt-1">
                    {fleet.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{fleet.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SYARAT & FORM PENDAFTARAN KHUSUS MITRA GOPANG */}
        <section
          id="form-daftar-gopang"
          className="bg-[#E8F5E9]/50 border-t border-[#E0E0E0] py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Persyaratan Mitra */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                      <FileCheck2 className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading font-bold text-lg text-[#263238]">
                        Persyaratan Mitra GOPANG
                      </h2>
                      <p className="text-xs text-gray-500">
                        Pastikan Anda memenuhi ketentuan dasar berikut
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3 text-xs sm:text-sm text-[#263238]/85">
                    {[
                      "Warga Negara Indonesia dengan KTP aktif.",
                      "Memiliki SIM C (untuk Motor) atau SIM A / B1 (untuk Pickup & Box) yang masih berlaku.",
                      "STNK kendaraan aktif dan kendaraan dalam kondisi bersih serta layak jalan.",
                      "Menyediakan wadah/box/terpal bersih agar hasil panen terhindar dari debu, hujan, dan kontaminasi.",
                      "Memiliki smartphone aktif dengan akses internet dan GPS untuk memperbarui status pengantaran.",
                    ].map((req) => (
                      <li key={req} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#E0E0E0] space-y-2 text-xs text-gray-600">
                  <p className="font-semibold text-[#263238] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
                    Bukan Mendaftar Sebagai Kurir?
                  </p>
                  <p className="leading-relaxed">
                    Halaman ini dikhususkan untuk pendaftaran pengemudi logistik{" "}
                    <strong>Mitra GOPANG</strong>. Jika Anda ingin berbelanja atau menjual hasil
                    kebun, gunakan halaman pendaftaran pengguna:
                  </p>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1 font-semibold text-[#2E7D32] hover:underline pt-1"
                  >
                    <span>Daftar sebagai Konsumen, Petani, atau Pembeli Bisnis</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right: Dedicated GOPANG Registration Form */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold mb-2">
                    Formulir Khusus Mitra Logistik
                  </span>
                  <h2 className="font-heading font-bold text-2xl text-[#263238]">
                    Daftar Akun Mitra Kurir GOPANG
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Lengkapi data diri dan informasi kendaraan Anda untuk langsung mengakses
                    Dashboard Mitra GOPANG.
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
                        Nama Lengkap (Sesuai KTP)
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Rahmat Hidayat"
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
                        Email Akun GOPANG
                      </label>
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="mitra@gopang.id"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Jenis Armada Kendaraan
                      </label>
                      <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
                      >
                        {FLEET_TYPES.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Nomor Polisi / Plat Kendaraan
                      </label>
                      <input
                        type="text"
                        required
                        value={plateNumber}
                        onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                        placeholder="Contoh: D 8421 GP"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm uppercase focus:border-[#2E7D32] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Area Layanan Pengantaran
                      </label>
                      <select
                        value={serviceArea}
                        onChange={(e) => setServiceArea(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
                      >
                        {SERVICE_AREAS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#263238] mb-1">
                        Kota / Kabupaten Domisili
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Contoh: Bandung"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#263238] mb-1">
                      Alamat Domisili Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Jl. Pasteur No. 10, Kec. Sukajadi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-[#2E7D32] text-white font-semibold text-sm hover:bg-[#256628] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Truck className="w-4 h-4" />
                    <span>
                      {loading ? "Mendaftarkan Mitra GOPANG..." : "Daftar & Masuk Dashboard GOPANG"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <p className="text-center text-xs text-gray-600">
                  Sudah terdaftar sebagai Mitra GOPANG?{" "}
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
