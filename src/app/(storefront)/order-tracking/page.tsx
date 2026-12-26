"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Circle, Package } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { ordersService } from "@/services/orders.service";
import type { OrderRecord } from "@/types/api";
import { formatDate } from "@/utils/format";

function OrderTrackingInner() {
  const params = useSearchParams();
  const initialOrder = params.get("order") || "WF-2026-1048";
  const [orderInput, setOrderInput] = useState(initialOrder);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const lookup = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await ordersService.trackOrder(num.trim());
      setOrder(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void lookup(initialOrder);
  }, [initialOrder]);

  return (
    <div className="wf-container py-12 lg:py-16 max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <p className="wf-kicker text-[#6b6862]">Courier Telemetry</p>
        <Headline as="h1" text="Track Your Order" className="text-3xl sm:text-4xl font-medium tracking-tight mt-1.5" />
        <p className="text-xs text-[#6b6862] mt-2">
          Enter your WE FIVE order number (sample: <code className="font-mono">WF-2026-1048</code>).
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(orderInput);
        }}
        className="flex gap-2.5 mb-10"
      >
        <input
          value={orderInput}
          onChange={(e) => setOrderInput(e.target.value)}
          placeholder="WF-2026-1048"
          className="flex-1 h-11 px-4 border border-[#e5e2dc] text-xs outline-none focus:border-[#111111]"
        />
        <Button type="submit" loading={loading}>
          Track
        </Button>
      </form>

      {order ? (
        <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#eeece7]">
            <div>
              <p className="font-mono text-sm font-semibold">{order.orderNumber}</p>
              <p className="text-xs text-[#6b6862] mt-1">{order.deliveryMethodName}</p>
              {order.trackingCode && (
                <p className="text-[11px] font-mono text-[#99958e] mt-0.5">
                  AWB: {order.trackingCode}
                </p>
              )}
            </div>
            <div className="text-right">
              <span className="px-2.5 py-1 bg-[#f7f6f3] border border-[#e5e2dc] text-[10px] font-semibold uppercase tracking-[0.14em]">
                {order.status}
              </span>
              <p className="text-[11px] text-[#6b6862] mt-2">
                ETA: {formatDate(order.estimatedDelivery)}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {order.timeline.map((event, idx) => (
              <div key={event.label} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      event.completed
                        ? "bg-[#111111] text-white"
                        : "border border-[#cfc9bf] text-[#cfc9bf]"
                    }`}
                  >
                    {event.completed ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Circle className="w-2.5 h-2.5" />
                    )}
                  </div>
                  {idx < order.timeline.length - 1 && (
                    <div className="w-[1px] flex-1 bg-[#e5e2dc] mt-1.5" />
                  )}
                </div>
                <div className="pb-4">
                  <p className="text-xs font-semibold text-[#111111]">{event.label}</p>
                  <p className="text-xs text-[#6b6862] mt-0.5">{event.description}</p>
                  <p className="text-[10.5px] text-[#99958e] mt-1">{event.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : searched ? (
        <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-10 text-center text-xs text-[#6b6862]">
          <Package className="w-8 h-8 mx-auto mb-3 text-[#cfc9bf]" />
          No order found matching &ldquo;{orderInput}&rdquo;.
        </div>
      ) : null}
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-center text-xs text-[#6b6862]">Loading tracking...</div>}>
      <OrderTrackingInner />
    </Suspense>
  );
}
