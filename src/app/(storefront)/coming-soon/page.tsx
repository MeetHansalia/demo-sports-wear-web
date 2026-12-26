import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";

export const metadata: Metadata = {
  title: "Coming Soon · Drop 05",
  description: "Preview the upcoming WE FIVE Sportswear architectural release.",
};

export default function ComingSoonPage() {
  return (
    <div className="relative min-h-[76vh] bg-[#111111] text-white flex items-center overflow-hidden">
      <img
        src="/images/hero-main.jpg"
        alt="WE FIVE Drop 05 Teaser"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/55" />

      <div className="wf-container relative z-10 py-20 max-w-2xl">
        <p className="wf-kicker text-white/70">Archive Release · Drop 05</p>
        <Headline as="h1" text="Monolith Winter System" className="text-4xl sm:text-6xl font-medium tracking-tight mt-3 leading-[1.05]" />
        <p className="font-editorial italic text-2xl text-white/85 mt-3">
          Coming January 2027.
        </p>
        <p className="text-sm text-white/75 leading-relaxed mt-5 max-w-lg">
          Merino-bonded thermal layers, waterproof taped commuter shells, and a refined tonal slate capsule. Reserve early access ahead of public release.
        </p>

        <div className="mt-8 grid grid-cols-3 gap-4 max-w-sm border-t border-b border-white/20 py-5">
          <div>
            <p className="text-2xl font-medium">24h</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">Early Access</p>
          </div>
          <div>
            <p className="text-2xl font-medium">180</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">Numbered Units</p>
          </div>
          <div>
            <p className="text-2xl font-medium">03</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">Mineral Tones</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/waitlist">
            <Button variant="light" size="lg">
              Join Private Waitlist
            </Button>
          </Link>
          <Link href="/shop">
            <Button
              variant="outline"
              size="lg"
              className="border-white/70 text-white hover:bg-white hover:text-[#111111]"
            >
              Shop Current Archive
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
