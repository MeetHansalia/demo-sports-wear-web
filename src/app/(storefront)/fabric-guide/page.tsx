import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";

export const metadata: Metadata = {
  title: "Fabric Guide",
  description: "Explore WE FIVE proprietary recycled technical fabrics and garment care.",
};

const FABRICS = [
  {
    code: "WF-INTERLOCK™ 240",
    name: "Sculpting Double-Knit Interlock",
    composition: "72% Recycled Polyamide, 28% Lycra® Elastane",
    weight: "240 GSM",
    bestFor: "Pilates, Studio, Strength Training",
    desc: "High-density matte interlock offering opaque squat-proof confidence, cooling skin contact, and superior four-way snapback recovery.",
  },
  {
    code: "WF-SHIELD™ 165",
    name: "Weather-Shielded Matte Weave",
    composition: "88% Recycled Nylon, 12% Elastane",
    weight: "165 GSM",
    bestFor: "Outerwear, Warm-ups, Urban Commute",
    desc: "Japanese double-weave nylon finished with a PFC-free water-repellent barrier that sheds wind and light rain silently.",
  },
  {
    code: "WF-AERO™ 68",
    name: "Featherweight Ripstop Shell",
    composition: "100% Recycled Ripstop Nylon",
    weight: "68 GSM",
    bestFor: "Running & Endurance Pace",
    desc: "Micro-grid ultralight ripstop engineered to block morning chill while packing down to palm size inside its chest pocket.",
  },
  {
    code: "WF-MOVE™ 190",
    name: "Architectural Stretch Twill",
    composition: "86% Recycled Polyamide, 14% Elastane",
    weight: "190 GSM",
    bestFor: "Tailored Trousers & Travel",
    desc: "Crease-resistant technical twill that holds sharp trouser geometry through flights and long studio days.",
  },
];

export default function FabricGuidePage() {
  return (
    <div className="wf-container py-14 lg:py-20 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border-b border-[#e5e2dc] pb-14">
        <div className="lg:col-span-6 space-y-4">
          <p className="wf-kicker text-[#6b6862]">Material Library</p>
          <Headline as="h1" text="Fabric Guide" className="text-4xl sm:text-5xl font-medium tracking-tight" />
          <p className="text-sm text-[#4a4844] leading-relaxed">
            Every WE FIVE silhouette starts at the yarn level — matte, durable, breathable, and milled with high recycled content for lower environmental footprint.
          </p>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/images/fabric-studio.jpg"
            alt="WE FIVE Material Research"
            className="w-full aspect-[16/9] object-cover bg-[#eeece7]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FABRICS.map((f) => (
          <div key={f.code} className="border border-[#e5e2dc] p-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#6b6862]">{f.code}</span>
              <span className="text-[10.5px] uppercase tracking-[0.14em] px-2.5 py-1 bg-[#f7f6f3] border border-[#e5e2dc]">
                {f.weight}
              </span>
            </div>
            <h2 className="text-xl font-medium text-[#111111]">{f.name}</h2>
            <p className="text-xs sm:text-sm text-[#4a4844] leading-relaxed">{f.desc}</p>
            <div className="pt-3 border-t border-[#eeece7] text-[11px] space-y-1 text-[#6b6862]">
              <p><strong className="text-[#111111]">Composition:</strong> {f.composition}</p>
              <p><strong className="text-[#111111]">Best For:</strong> {f.bestFor}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link href="/shop">
          <Button size="lg">Shop by Collection</Button>
        </Link>
      </div>
    </div>
  );
}
