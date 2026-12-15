import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatRupiah, formatDateID } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MarketPricesPage() {
  const prices = await prisma.marketPrice.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
            Transparansi Ekosistem
          </span>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
            Informasi Harga Pasar Harian
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Perbandingan harga langsung di tingkat petani vs rata-rata pasar tradisional.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E0E0E0] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E0E0E0] bg-[#FAFAFA] text-xs font-semibold text-gray-600">
                <th className="py-3.5 px-5">Komoditas</th>
                <th className="py-3.5 px-5">Kategori</th>
                <th className="py-3.5 px-5">Wilayah</th>
                <th className="py-3.5 px-5">Harga Petani</th>
                <th className="py-3.5 px-5">Harga Pasar Umum</th>
                <th className="py-3.5 px-5">Tren</th>
                <th className="py-3.5 px-5">Pembaruan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E0E0]/60 text-sm">
              {prices.map((p) => (
                <tr key={p.id} className="hover:bg-[#E8F5E9]/30">
                  <td className="py-4 px-5 font-semibold text-[#263238]">{p.commodityName}</td>
                  <td className="py-4 px-5 text-gray-600">{p.category}</td>
                  <td className="py-4 px-5 text-gray-600">{p.region}</td>
                  <td className="py-4 px-5 font-bold text-[#2E7D32]">
                    {formatRupiah(p.farmerPrice)}/kg
                  </td>
                  <td className="py-4 px-5 text-gray-500 line-through">
                    {formatRupiah(p.marketPrice)}/kg
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.trend === "NAIK"
                          ? "bg-amber-50 text-amber-700"
                          : p.trend === "TURUN"
                          ? "bg-green-50 text-[#2E7D32]"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.trend === "NAIK" && <TrendingUp className="w-3.5 h-3.5" />}
                      {p.trend === "TURUN" && <TrendingDown className="w-3.5 h-3.5" />}
                      {p.trend === "STABIL" && <Minus className="w-3.5 h-3.5" />}
                      {p.trend} ({p.changePercent > 0 ? `+${p.changePercent}%` : `${p.changePercent}%`})
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs text-gray-500">{formatDateID(p.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </div>
  );
}
