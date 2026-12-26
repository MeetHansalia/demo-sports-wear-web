"use client";

import { useState } from "react";

const POSITIONS = [
  { top: "22%", left: "28%" },
  { top: "48%", left: "62%" },
  { top: "70%", left: "36%" },
];

export function FeatureHotspots({ items }: { items: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const spots = items.slice(0, 3);

  if (!spots.length) return null;

  return (
    <div className="pointer-events-none absolute inset-0">
      {spots.map((item, index) => (
        <button
          key={item}
          type="button"
          className="pointer-events-auto absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ccff00] bg-[#070807]/80"
          style={POSITIONS[index]}
          aria-label={item}
          onClick={() => setOpen((current) => (current === index ? null : index))}
        >
          <span className="absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-sm bg-[#070807]/90 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[#ccff00]">
            {open === index ? item : "Info"}
          </span>
        </button>
      ))}
    </div>
  );
}
