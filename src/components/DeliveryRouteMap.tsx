"use client";

import React, { useState } from "react";
import { MapPin, Navigation, Clock, Route, ExternalLink } from "lucide-react";

export function DeliveryRouteMap({
  pickupAddress,
  dropoffAddress,
  deliveryStatus = "MENUNGGU_KURIR",
  distanceKm = 8.5,
  estimatedMins = 45,
}: {
  pickupAddress: string;
  dropoffAddress: string;
  deliveryStatus?: string;
  distanceKm?: number;
  estimatedMins?: number;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const defaultFocus =
    deliveryStatus === "PRODUK_DIAMBIL" ||
    deliveryStatus === "DALAM_PERJALANAN" ||
    deliveryStatus === "PESANAN_SELESAI"
      ? "dropoff"
      : "pickup";

  const [mapFocus, setMapFocus] = useState<"pickup" | "dropoff">(defaultFocus);

  const activeQuery =
    mapFocus === "pickup" ? `${pickupAddress}, Indonesia` : `${dropoffAddress}, Indonesia`;

  const iframeSrc = apiKey
    ? `https://www.google.com/maps/embed/v1/directions?key=${encodeURIComponent(
        apiKey
      )}&origin=${encodeURIComponent(pickupAddress)}&destination=${encodeURIComponent(
        dropoffAddress
      )}&mode=driving`
    : `https://maps.google.com/maps?q=${encodeURIComponent(
        activeQuery
      )}&t=m&z=14&ie=UTF8&iwloc=near&output=embed`;

  const externalDirectionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    pickupAddress
  )}&destination=${encodeURIComponent(dropoffAddress)}&travelmode=driving`;

  return (
    <div className="rounded-2xl border border-[#E0E0E0] bg-[#FAFAFA] overflow-hidden space-y-0">
      {/* Top Map Controls */}
      <div className="p-3 bg-white border-b border-[#E0E0E0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {!apiKey ? (
            <>
              <button
                type="button"
                onClick={() => setMapFocus("pickup")}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  mapFocus === "pickup"
                    ? "bg-[#2E7D32] text-white shadow-xs"
                    : "bg-[#FAFAFA] text-[#263238] border border-[#E0E0E0] hover:bg-[#E8F5E9]"
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Titik Jemput (Petani)</span>
              </button>
              <button
                type="button"
                onClick={() => setMapFocus("dropoff")}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  mapFocus === "dropoff"
                    ? "bg-[#2E7D32] text-white shadow-xs"
                    : "bg-[#FAFAFA] text-[#263238] border border-[#E0E0E0] hover:bg-[#E8F5E9]"
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Titik Tujuan (Pembeli)</span>
              </button>
            </>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
              Rute Langsung Google Maps API
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1 font-medium">
            <Route className="w-3.5 h-3.5 text-[#2E7D32]" />
            ~{distanceKm} km
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-[#FFB74D]" />
            ~{estimatedMins} mnt
          </span>
        </div>
      </div>

      {/* Live Interactive Map Iframe */}
      <div className="relative w-full h-64 sm:h-72 bg-[#E8F5E9]/40">
        <iframe
          key={iframeSrc}
          title={`Peta Pengiriman Ruang Pangan — ${
            mapFocus === "pickup" ? pickupAddress : dropoffAddress
          }`}
          src={iframeSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
          allowFullScreen
        />
      </div>

      {/* Bottom Route Summary & Turn-by-Turn Action */}
      <div className="p-3 bg-white border-t border-[#E0E0E0] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="min-w-0 flex-1">
          <p className="text-gray-500 truncate">
            Menampilkan:{" "}
            <strong className="text-[#263238]">
              {apiKey
                ? `${pickupAddress} → ${dropoffAddress}`
                : mapFocus === "pickup"
                ? pickupAddress
                : dropoffAddress}
            </strong>
          </p>
        </div>
        <a
          href={externalDirectionsUrl}
          target="_blank"
          rel="noreferrer"
          className="px-3.5 py-1.5 rounded-xl bg-[#E8F5E9] text-[#2E7D32] hover:bg-[#2E7D32] hover:text-white transition-colors font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Rute Penuh Google Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
