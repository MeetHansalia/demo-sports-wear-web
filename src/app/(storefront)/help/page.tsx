import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, HelpCircle, Package, RefreshCw, Ruler, ShieldCheck, Truck } from "lucide-react";
import { Headline } from "@/components/fx/Headline";

export const metadata: Metadata = {
  title: "Help Centre",
  description: "Guides, order support, fit assistance, and care resources.",
};

const TOPICS = [
  { title: "Track an Order", desc: "Real-time parcel status and courier telemetry.", href: "/order-tracking", icon: Package },
  { title: "Returns & Exchanges", desc: "Start a free size exchange or 30-day return.", href: "/returns", icon: RefreshCw },
  { title: "AI Size Assistant", desc: "Interactive shoulder, chest, waist & hip guidance.", href: "/ai-size-assistant", icon: Ruler },
  { title: "Shipping Policy", desc: "Delivery timelines, express rates, and pickup.", href: "/shipping-policy", icon: Truck },
  { title: "FAQ", desc: "Instant answers to common client questions.", href: "/faq", icon: HelpCircle },
  { title: "Contact Client Care", desc: "Speak with a WE FIVE studio specialist.", href: "/contact", icon: ShieldCheck },
];

export default function HelpCentrePage() {
  return (
    <div className="wf-container py-14 lg:py-20 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <p className="wf-kicker text-[#6b6862]">Client Care</p>
        <Headline as="h1" text="Help Centre" className="text-4xl sm:text-5xl font-medium tracking-tight mt-2" />
        <p className="text-sm text-[#6b6862] mt-3">
          Everything you need for orders, sizing, fabric care, and membership privileges.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {TOPICS.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.title}
              href={t.href}
              className="group border border-[#e5e2dc] hover:border-[#111111] p-7 transition-colors flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <Icon className="w-5 h-5 text-[#111111]" />
                <h2 className="text-base font-medium text-[#111111]">{t.title}</h2>
                <p className="text-xs text-[#6b6862] leading-relaxed">{t.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                Open <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
