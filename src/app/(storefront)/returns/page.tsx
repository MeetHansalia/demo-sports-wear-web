"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { useToast } from "@/contexts/ToastContext";
import { ordersService } from "@/services/orders.service";
import type { GarmentSize } from "@/types/api";

function ReturnsInner() {
  const params = useSearchParams();
  const { notify } = useToast();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [itemName, setItemName] = useState("");
  const [type, setType] = useState<"Return" | "Exchange">("Exchange");
  const [exchangeSize, setExchangeSize] = useState<GarmentSize>("S");
  const [reason, setReason] = useState("Size exchange — prefer closer fit");
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await ordersService.requestReturn({
        orderNumber,
        itemName,
        type,
        reason,
        exchangeSize: type === "Exchange" ? exchangeSize : undefined,
      });
      setSubmittedId(res.data.id);
      notify("Return / exchange request registered.", "success");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wf-container py-12 lg:py-16 max-w-2xl mx-auto">
      <div className="border-b border-[#e5e2dc] pb-6 mb-8">
        <p className="wf-kicker text-[#6b6862]">30-Day Guarantee</p>
        <Headline as="h1" text="Returns & Exchanges" className="text-3xl sm:text-4xl font-medium tracking-tight mt-1" />
        <p className="text-xs text-[#6b6862] mt-2">
          Size exchanges are prioritized and complimentary within 30 days of delivery.
        </p>
      </div>

      {submittedId ? (
        <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#3f5f46] text-white mx-auto flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-medium">Request Received</h2>
          <p className="text-xs text-[#4a4844]">
            Reference ID: <code className="font-mono font-semibold">{submittedId}</code>. Our studio care team will confirm pickup details shortly.
          </p>
          <Button variant="outline" onClick={() => setSubmittedId(null)}>
            Submit Another Request
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="border border-[#e5e2dc] p-6 sm:p-8 space-y-5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            {(["Exchange", "Return"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`h-11 font-semibold uppercase tracking-[0.14em] border cursor-pointer ${
                  type === t ? "bg-[#111111] text-white border-[#111111]" : "border-[#e5e2dc]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Order Number
            </label>
            <input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="WF-2026-1048"
              className="w-full h-11 px-3 border border-[#e5e2dc]"
            />
          </div>

          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Item Name
            </label>
            <input
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Quiet Sculpt High-Rise Legging (Obsidian · M)"
              className="w-full h-11 px-3 border border-[#e5e2dc]"
            />
          </div>

          {type === "Exchange" && (
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                Preferred Exchange Size
              </label>
              <select
                value={exchangeSize}
                onChange={(e) => setExchangeSize(e.target.value as GarmentSize)}
                className="w-full h-11 px-3 border border-[#e5e2dc] bg-white"
              >
                {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Reason
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-3 border border-[#e5e2dc]"
            />
          </div>

          <Button type="submit" fullWidth size="lg" loading={submitting}>
            Submit {type} Request
          </Button>
        </form>
      )}
    </div>
  );
}

export default function ReturnsPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-center text-xs text-[#6b6862]">Loading...</div>}>
      <ReturnsInner />
    </Suspense>
  );
}
