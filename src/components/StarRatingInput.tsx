"use client";

import React, { useId, useState } from "react";

const RATING_LABELS: Record<number, string> = {
  5: "Sangat Segar & Memuaskan",
  4: "Segar & Berkualitas",
  3: "Cukup Baik",
  2: "Kurang Memuaskan",
  1: "Perlu Perbaikan",
};

export function StarRatingInput({
  value,
  onChange,
  label = "Parameter Bintang",
  sizeRem = 2.25,
}: {
  value: number;
  onChange: (next: number) => void;
  label?: string;
  sizeRem?: number;
}) {
  const inputId = useId();
  const [hoverVal, setHoverVal] = useState<number | null>(null);
  const displayVal = hoverVal ?? value;

  const handlePointerMove = (e: React.PointerEvent<HTMLInputElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const hoveredStar = Math.min(5, Math.max(1, Math.ceil(ratio * 5)));
    setHoverVal(hoveredStar);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-semibold text-[#263238]">
          {label}
        </label>
        <output
          htmlFor={inputId}
          aria-hidden="true"
          className="text-xs font-semibold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full"
        >
          {displayVal}/5 &bull; {RATING_LABELS[displayVal] || "Baik"}
        </output>
      </div>

      <div className="flex items-center gap-3">
        <input
          id={inputId}
          type="range"
          min={1}
          max={5}
          step={1}
          value={value}
          aria-valuetext={`${value} dari 5 bintang (${RATING_LABELS[value] || ""})`}
          onChange={(e) => {
            setHoverVal(null);
            onChange(Number(e.target.value));
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverVal(null)}
          onBlur={() => setHoverVal(null)}
          style={
            {
              "--star-size": `${sizeRem}rem`,
              "--control-value": value,
              ...(hoverVal !== null ? { "--preview-value": hoverVal } : {}),
            } as React.CSSProperties
          }
          className="rp-rating"
        />
      </div>
    </div>
  );
}
