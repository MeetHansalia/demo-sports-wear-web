import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";

export const metadata: Metadata = {
  title: "Loyalty Rewards",
  description: "Earn and redeem WE FIVE Quiet Points across every archive release.",
};

export default function LoyaltyPage() {
  return (
    <div className="wf-container py-14 lg:py-20 space-y-14 max-w-4xl mx-auto">
      <div className="text-center space-y-3">
        <p className="wf-kicker text-[#6b6862]">Quiet Points</p>
        <Headline as="h1" text="Loyalty Rewards" className="text-4xl sm:text-5xl font-medium tracking-tight" />
        <p className="text-sm text-[#6b6862] max-w-xl mx-auto">
          Earn points on every order, fit profile completion, and verified review. Redeem seamlessly at checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-center">
        {[
          { pts: "500 pts", reward: "₹500 Archive Voucher" },
          { pts: "1,200 pts", reward: "₹1,500 Capsule Credit" },
          { pts: "2,500 pts", reward: "Complimentary Transit Accessory" },
        ].map((r) => (
          <div key={r.pts} className="border border-[#e5e2dc] bg-[#f7f6f3] p-7 space-y-2">
            <p className="text-2xl font-medium text-[#111111]">{r.pts}</p>
            <p className="text-xs text-[#6b6862]">{r.reward}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link href="/account">
          <Button size="lg">View My Points Balance</Button>
        </Link>
      </div>
    </div>
  );
}
