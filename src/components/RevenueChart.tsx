"use client";

import React from "react";
import { formatRupiah } from "@/lib/format";

export interface ChartPoint {
  label: string;
  value: number;
  highlight?: boolean;
}

export function RevenueChart({
  data,
  title,
}: {
  data: ChartPoint[];
  title: string;
}) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="bg-white rounded-2xl border border-[#E0E0E0] p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-heading font-semibold text-base text-[#263238]">{title}</h3>
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-semibold">
          Grafik Penjualan
        </span>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-7 gap-3 items-end h-48 pt-6">
        {data.map((point) => {
          const heightPct = Math.max(12, Math.round((point.value / maxVal) * 100));
          return (
            <div key={point.label} className="flex flex-col items-center gap-2 h-full justify-end group">
              <div className="relative w-full flex justify-center items-end h-full">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full max-w-10 rounded-t-xl transition-all duration-300 ${
                    point.highlight
                      ? "bg-[#2E7D32] shadow-sm"
                      : "bg-[#E8F5E9] group-hover:bg-[#4CAF50]"
                  }`}
                />
                <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 bg-[#263238] text-white text-[10px] px-2 py-0.5 rounded-md whitespace-nowrap pointer-events-none z-10">
                  {formatRupiah(point.value)}
                </span>
              </div>
              <span className="text-[11px] font-medium text-gray-500">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
