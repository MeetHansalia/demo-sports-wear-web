import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/common/Button";

export const metadata: Metadata = {
  title: "About Us",
  description: "The philosophy and material craft behind WE FIVE Sportswear.",
};

export default function AboutPage() {
  return (
    <div>
      <section className="relative h-[55vh] min-h-[380px] overflow-hidden bg-[#1a1a18]">
        <img
          src="/images/hero-main.jpg"
          alt="WE FIVE Sportswear Studio"
          className="w-full h-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="wf-container relative z-10 h-full flex flex-col justify-end pb-14 text-white">
          <p className="wf-kicker text-white/75">About WE FIVE</p>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-tight mt-2">
            Quiet Power Within.
          </h1>
        </div>
      </section>

      <section className="wf-container py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5 text-sm leading-relaxed text-[#4a4844]">
          <p className="wf-kicker text-[#6b6862]">Our Manifesto</p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#111111]">
            Restraint is a form of strength.
          </h2>
          <p>
            WE FIVE Sportswear was created for athletes, architects, and everyday movers who seek technical excellence without visual clutter. Every garment strips away excess branding in favour of matte tactile textiles, calm tonal palettes, and anatomical seam engineering.
          </p>
          <p>
            Designed in Mumbai and milled in partnership with recycled polyamide specialists, our archive is produced in disciplined runs — each style tested across 50+ training and travel hours before reaching your wardrobe.
          </p>
          <div className="pt-3 flex gap-3">
            <Link href="/shop"><Button>Explore the Archive</Button></Link>
            <Link href="/fabric-guide"><Button variant="outline">Fabric Guide</Button></Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/images/brand-story.jpg"
            alt="WE FIVE studio poise"
            className="w-full max-w-md mx-auto aspect-[3/4] object-cover object-top bg-[#f2f0eb]"
          />
        </div>
      </section>
    </div>
  );
}
