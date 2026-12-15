import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 space-y-5">
        <h1 className="font-heading font-bold text-3xl text-[#263238]">Syarat dan Ketentuan</h1>
        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-4 text-sm text-gray-700 leading-relaxed">
          <p>
            Petani mitra wajib mencantumkan informasi stok, harga, dan tanggal panen yang akurat
            serta menjaga kualitas hasil pertanian sesuai deskripsi produk.
          </p>
          <p>
            Pembayaran melalui payment gateway dijalankan dalam mode sandbox hingga kredensial resmi
            Midtrans atau Xendit terhubung pada pengaturan platform.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
