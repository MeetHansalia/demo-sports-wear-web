"use client";

import { Marquee } from "@/components/ui/marquee";

const ITEMS = [
  "WE FIVE",
  "Athlete of 2050",
  "Quiet Power Within",
  "Recycled Technical Yarns",
  "Mumbai · London · Tokyo",
];

export function BrandMarquee() {
  return (
    <div className="border-y border-[#ccff00]/20 bg-[#070807] py-3">
      <Marquee pauseOnHover className="[--duration:28s] [--gap:2.5rem]">
        {ITEMS.map((item) => (
          <span
            key={item}
            className="fx-headline text-sm sm:text-base tracking-[0.22em] text-[#ccff00]"
          >
            {item}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
