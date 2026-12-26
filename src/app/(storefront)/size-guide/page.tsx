"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Ruler } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { cmToIn, cn } from "@/utils/format";

const WOMEN_ROWS = [
  { size: "XS", chest: [78, 83], waist: [60, 65], hip: [86, 91] },
  { size: "S", chest: [84, 89], waist: [66, 71], hip: [92, 97] },
  { size: "M", chest: [90, 96], waist: [72, 78], hip: [98, 104] },
  { size: "L", chest: [97, 104], waist: [79, 86], hip: [105, 112] },
  { size: "XL", chest: [105, 112], waist: [87, 95], hip: [113, 120] },
];

const MEN_ROWS = [
  { size: "S", chest: [91, 96], waist: [76, 81], hip: [91, 96] },
  { size: "M", chest: [97, 102], waist: [82, 87], hip: [97, 102] },
  { size: "L", chest: [103, 109], waist: [88, 94], hip: [103, 109] },
  { size: "XL", chest: [110, 116], waist: [95, 101], hip: [110, 116] },
  { size: "XXL", chest: [117, 124], waist: [102, 109], hip: [117, 124] },
];

export default function SizeGuidePage() {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [gender, setGender] = useState<"women" | "men">("women");
  const rows = gender === "women" ? WOMEN_ROWS : MEN_ROWS;

  const fmt = (pair: number[]) =>
    unit === "cm"
      ? `${pair[0]}–${pair[1]} cm`
      : `${cmToIn(pair[0])}–${cmToIn(pair[1])}"`;

  return (
    <div className="wf-container py-12 lg:py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#e5e2dc] pb-8">
        <div>
          <p className="wf-kicker text-[#6b6862]">Fit Reference</p>
          <Headline as="h1" text="Size Guide" className="text-3xl sm:text-5xl font-medium tracking-tight mt-1.5" />
          <p className="text-xs sm:text-sm text-[#6b6862] mt-2.5 max-w-xl">
            Body measurement ranges across WE FIVE Sculpt, Compression, Fitted, and Relaxed silhouettes.
          </p>
        </div>
        <Link href="/ai-size-assistant">
          <Button>
            <Ruler className="w-3.5 h-3.5" />
            Launch AI Size Assistant
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex border border-[#e5e2dc]">
          {(["women", "men"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={cn(
                "px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer",
                gender === g ? "bg-[#111111] text-white" : "bg-white text-[#6b6862]",
              )}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="inline-flex border border-[#e5e2dc]">
          {(["cm", "in"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={cn(
                "px-4 py-2 text-xs font-semibold uppercase cursor-pointer",
                unit === u ? "bg-[#111111] text-white" : "bg-white text-[#6b6862]",
              )}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto border border-[#e5e2dc]">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#f7f6f3] text-[10.5px] uppercase tracking-[0.16em] text-[#6b6862]">
            <tr>
              <th className="px-6 py-4">Size</th>
              <th className="px-6 py-4">Chest / Bust</th>
              <th className="px-6 py-4">Natural Waist</th>
              <th className="px-6 py-4">Full Hip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eeece7]">
            {rows.map((r) => (
              <tr key={r.size} className="hover:bg-[#faf9f7]">
                <td className="px-6 py-4 font-semibold">{r.size}</td>
                <td className="px-6 py-4">{fmt(r.chest)}</td>
                <td className="px-6 py-4">{fmt(r.waist)}</td>
                <td className="px-6 py-4">{fmt(r.hip)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Chest / Bust",
            desc: "Measure around the fullest part of your chest with arms relaxed at your sides, keeping the tape parallel to the floor.",
          },
          {
            title: "Natural Waist",
            desc: "Find the narrowest torso point above your hip bones. Measure comfortably after exhaling naturally.",
          },
          {
            title: "Full Hip",
            desc: "Stand with feet together and measure around the widest circumference of your seat and hips.",
          },
        ].map((tip) => (
          <div key={tip.title} className="border border-[#e5e2dc] bg-[#faf9f7] p-6 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
              {tip.title}
            </h2>
            <p className="text-xs text-[#4a4844] leading-relaxed">{tip.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
