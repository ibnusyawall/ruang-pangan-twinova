import React from "react";
import Link from "next/link";
import { Users, BookOpen, HeartHandshake, Cpu, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function KomunitasPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
            Modul Ekosistem Ruang Pangan
          </span>
          <h1 className="font-heading font-bold text-3xl text-[#263238]">
            Komunitas, Edukasi, Donasi &amp; Smart Farming
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            Arsitektur modular Ruang Pangan mendukung pertumbuhan ekosistem pertanian Indonesia
            secara menyeluruh.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-3">
            <span className="w-11 h-11 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
            <h2 className="font-heading font-bold text-xl text-[#263238]">Ruang Komunitas</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Forum diskusi antar petani Lembang, Batu, Garut, dan pelaku kuliner untuk berbagi
              jadwal panen raya dan kolaborasi pasokan.
            </p>
            <Link
              href="/register?role=PETANI"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E7D32] hover:underline"
            >
              <span>Gabung Komunitas Petani</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-3">
            <span className="w-11 h-11 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </span>
            <h2 className="font-heading font-bold text-xl text-[#263238]">Ruang Edukasi Petani</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Panduan standar pengemasan rantai dingin, pascapanen anti-susut, serta strategi
              pemasaran digital untuk UMKM dan HoReCa.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E7D32] hover:underline"
            >
              <span>Akses Materi di Dashboard Petani</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div id="donasi" className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-3">
            <span className="w-11 h-11 rounded-xl bg-[#FFB74D]/20 text-[#E65100] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </span>
            <h2 className="font-heading font-bold text-xl text-[#263238]">Ruang Donasi Pangan</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Salurkan hasil panen berlebih atau paket sayur keluarga ke panti asuhan dan dapur
              umum lokal untuk menekan food waste.
            </p>
            <span className="inline-block text-xs px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-semibold">
              Modul Siap Integrasi Mitra Sosial
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-3">
            <span className="w-11 h-11 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </span>
            <h2 className="font-heading font-bold text-xl text-[#263238]">
              Integrasi IoT Pertanian
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Arsitektur API terbuka untuk sensor kelembapan tanah, pH nutrisi hidroponik, dan
              prediksi panen berbasis AI.
            </p>
            <span className="inline-block text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-semibold">
              Status: Sensor Hardware Belum Terhubung (Siap Webhook)
            </span>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
