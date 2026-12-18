"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CameraOff,
  QrCode,
  ShieldCheck,
  MapPin,
  Sprout,
  ShoppingCart,
  Star,
  ArrowRight,
} from "lucide-react";
import { ProductCardData } from "./ProductCard";
import { useApp } from "./Providers";
import { formatRupiah } from "@/lib/format";

export function HarvestScannerPanel({
  products,
  onGoToCart,
}: {
  products: ProductCardData[];
  onGoToCart: () => void;
}) {
  const { addToCart, cartCount, showToast } = useApp();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [batchCodeInput, setBatchCodeInput] = useState("");
  const [scannedProduct, setScannedProduct] = useState<ProductCardData | null>(
    products[0] || null
  );

  useEffect(() => {
    if (!scannedProduct && products.length > 0) {
      setScannedProduct(products[0]);
    }
  }, [products, scannedProduct]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Perangkat atau browser ini tidak mendukung akses kamera langsung. Gunakan pilih kode batch panen di bawah."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        "Izin kamera belum diberikan. Anda tetap dapat memindai/memeriksa kode batch panen di bawah."
      );
    }
  };

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const query = batchCodeInput.trim().toLowerCase();
    if (!query) return;

    const found = products.find(
      (p) =>
        p.slug.toLowerCase().includes(query) ||
        p.name.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query)
    );

    if (found) {
      setScannedProduct(found);
      showToast(`Batch panen ditemukan: ${found.name}`, "success");
    } else {
      showToast("Kode batch atau nama komoditas tidak ditemukan.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-[#E3E8E2] p-5 sm:p-6 space-y-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF4E7] text-[#245C38] text-[11px] font-bold">
              <QrCode className="w-3.5 h-3.5" />
              Farm-to-Table QR Traceability
            </span>
            <h2 className="font-heading font-bold text-lg sm:text-xl text-[#252A25] mt-1.5">
              Scan Label Panen &amp; Cek Keaslian Kebun
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Arahkan kamera ke QR kemasan sayur Ruang Panganku atau pilih batch panen untuk melihat
              asal kebun petani dan langsung belanja.
            </p>
          </div>

          {cartCount > 0 && (
            <button
              type="button"
              onClick={onGoToCart}
              className="px-4 py-2 rounded-full bg-[#F4C542] text-[#252A25] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Buka Keranjang ({cartCount} kg)</span>
            </button>
          )}
        </div>

        {/* Camera Viewfinder Box */}
        <div className="relative rounded-3xl overflow-hidden bg-[#1F2721] aspect-[16/10] sm:aspect-[21/9] flex flex-col items-center justify-center text-white border border-[#E3E8E2]">
          {cameraActive ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Viewfinder Frame Overlay */}
              <div className="relative z-10 w-44 h-44 border-2 border-[#F4C542] rounded-3xl shadow-[0_0_0_9999px_rgba(0,0,0,0.42)] flex items-center justify-center">
                <span className="text-[11px] font-semibold bg-black/60 px-3 py-1 rounded-full text-[#F4C542]">
                  Arahkan ke QR Kemasan
                </span>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="absolute bottom-3 right-3 z-20 px-3.5 py-2 rounded-full bg-black/70 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CameraOff className="w-3.5 h-3.5" />
                <span>Matikan Kamera</span>
              </button>
            </>
          ) : (
            <div className="p-6 text-center space-y-3 max-w-sm">
              <div className="w-14 h-14 rounded-2xl bg-white/10 text-[#F4C542] flex items-center justify-center mx-auto">
                <Camera className="w-7 h-7" />
              </div>
              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                Aktifkan kamera HP untuk memindai label QR kemasan hasil panen, atau ketik nama/kode
                batch di bawah.
              </p>
              <button
                type="button"
                onClick={startCamera}
                className="px-5 py-2.5 rounded-full bg-[#F4C542] text-[#252A25] text-xs font-bold hover:bg-[#eab933] inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <Camera className="w-4 h-4" />
                <span>Buka Kamera Pemindai</span>
              </button>
            </div>
          )}
        </div>

        {cameraError && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
            {cameraError}
          </p>
        )}

        {/* Manual Batch Code / Product Lookup */}
        <form onSubmit={handleManualLookup} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={batchCodeInput}
            onChange={(e) => setBatchCodeInput(e.target.value)}
            placeholder="Ketik kode batch atau nama pangan (contoh: Tomat, Pakcoy, Apel)..."
            className="flex-1 h-11 px-4 rounded-xl bg-[#FFFDF5] border border-[#E3E8E2] text-sm focus:border-[#245C38] focus:bg-white outline-none"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-[#245C38] text-white text-xs sm:text-sm font-semibold hover:bg-[#1b472b] cursor-pointer shrink-0"
          >
            Cek Jejak Panen
          </button>
        </form>

        {/* Quick Batch Chips */}
        {products.length > 0 && (
          <div className="space-y-2">
            <span className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Simulasi Pindai Cepat Batch Panen Hari Ini:
            </span>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {products.slice(0, 6).map((p, idx) => {
                const selected = scannedProduct?.id === p.id;
                const code = `RP-BATCH-0${idx + 1}`;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setScannedProduct(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#245C38] text-white border-[#245C38]"
                        : "bg-[#FFFDF5] text-[#252A25] border-[#E3E8E2] hover:bg-[#EAF4E7]"
                    }`}
                  >
                    {code} &bull; {p.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Verified Traceability Result Card */}
      {scannedProduct && (
        <div className="bg-white rounded-3xl border-2 border-[#245C38]/25 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3E8E2]">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245C38]">
              <ShieldCheck className="w-4 h-4 text-[#4CAF50]" />
              Sertifikat Asal Kebun Terverifikasi
            </span>
            <span className="text-[11px] font-mono bg-[#EAF4E7] text-[#245C38] px-2.5 py-0.5 rounded-full font-semibold">
              ID: {scannedProduct.id.slice(-8).toUpperCase()}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <img
              src={
                scannedProduct.images?.[0]?.url || "/images/fresh-harvest-crate.jpg"
              }
              alt={scannedProduct.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-[#EAF4E7] border border-[#E3E8E2] shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {scannedProduct.category && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF4E7] text-[#245C38] text-[11px] font-semibold">
                    {scannedProduct.category.name}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#252A25]">
                  <Star className="w-3.5 h-3.5 text-[#F4C542] fill-[#F4C542]" />
                  {scannedProduct.ratingAvg.toFixed(1)}
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#252A25]">
                {scannedProduct.name}
              </h3>
              <p className="text-xs text-gray-600 flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5 text-[#245C38]" />
                <span>
                  Kebun Petani: <strong>{scannedProduct.farmer.farmName}</strong>
                </span>
              </p>
              <p className="text-xs text-gray-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#4CAF50]" />
                <span>Lokasi Panen: {scannedProduct.farmer.location || scannedProduct.farmer.city}</span>
              </p>
            </div>

            <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E3E8E2]">
              <div className="text-left sm:text-right">
                <span className="text-[11px] text-gray-500 block">Harga Langsung Petani</span>
                <span className="font-heading font-bold text-xl text-[#245C38]">
                  {formatRupiah(scannedProduct.pricePerKg)}
                </span>
                <span className="text-xs text-gray-500">/{scannedProduct.unit}</span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/produk/${scannedProduct.id}`}
                  className="px-3.5 py-2 rounded-full border border-[#E3E8E2] text-xs font-semibold hover:bg-[#EAF4E7]"
                >
                  Detail
                </Link>
                <button
                  type="button"
                  onClick={() => addToCart(scannedProduct.id, 1)}
                  className="px-4 py-2 rounded-full bg-[#245C38] text-white text-xs font-semibold hover:bg-[#1b472b] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-[#F4C542]" />
                  <span>+ Keranjang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
