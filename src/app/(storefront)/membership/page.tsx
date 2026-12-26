import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";

export const metadata: Metadata = {
  title: "Membership",
  description: "WE FIVE Collective membership tiers and privileges.",
};

const TIERS = [
  {
    name: "Core",
    threshold: "Complimentary on signup",
    earn: "10 pts / ₹100",
    perks: [
      "500 welcome Quiet Points",
      "Saved AI Size Assistant profile",
      "30-day complimentary size exchanges",
      "Birthday studio voucher",
    ],
  },
  {
    name: "Apex",
    threshold: "₹25,000 annual spend",
    earn: "15 pts / ₹100",
    perks: [
      "24-hour early access to numbered drops",
      "Complimentary express air shipping",
      "Invitation to private studio sessions",
      "Priority FASHN AI virtual fitting beta",
    ],
    featured: true,
  },
  {
    name: "Private",
    threshold: "₹60,000 annual spend",
    earn: "20 pts / ₹100",
    perks: [
      "48-hour archive reservation window",
      "Complimentary garment tailoring",
      "Dedicated client care concierge",
      "Annual numbered capsule gift",
    ],
  },
];

export default function MembershipPage() {
  return (
    <div className="wf-container py-14 lg:py-20 space-y-14">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="wf-kicker text-[#6b6862]">The Collective</p>
        <Headline as="h1" text="WE FIVE Membership" className="text-4xl sm:text-5xl font-medium tracking-tight" />
        <p className="text-sm text-[#6b6862] leading-relaxed">
          Thoughtful privileges crafted for repeat training, travel, and studio rituals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`p-8 border flex flex-col justify-between gap-8 ${
              tier.featured
                ? "bg-[#111111] text-white border-[#111111]"
                : "bg-white text-[#111111] border-[#e5e2dc]"
            }`}
          >
            <div className="space-y-4">
              <p
                className={`text-[10.5px] uppercase tracking-[0.18em] ${
                  tier.featured ? "text-white/60" : "text-[#6b6862]"
                }`}
              >
                {tier.threshold}
              </p>
              <h2 className="text-3xl font-medium">{tier.name}</h2>
              <p className="text-xs font-mono opacity-80">Earn {tier.earn}</p>
              <ul className="space-y-2.5 pt-4 text-xs">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/register">
              <Button variant={tier.featured ? "light" : "outline"} fullWidth>
                Join {tier.name}
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
