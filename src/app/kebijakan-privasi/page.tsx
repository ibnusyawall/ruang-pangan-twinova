import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 space-y-5">
        <h1 className="font-heading font-bold text-3xl text-[#263238]">Kebijakan Privasi</h1>
        <div className="bg-white rounded-2xl border border-[#E0E0E0] p-6 space-y-4 text-sm text-gray-700 leading-relaxed">
          <p>
            RUANG PANGAN berkomitmen melindungi data pribadi petani, konsumen, pembeli bisnis, dan
            mitra kurir sesuai peraturan perundang-undangan yang berlaku di Indonesia.
          </p>
          <p>
            Data lokasi dan alamat pengiriman hanya digunakan untuk memfasilitasi pencocokan petani
            terdekat serta pengantaran pesanan oleh mitra kurir terverifikasi.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
