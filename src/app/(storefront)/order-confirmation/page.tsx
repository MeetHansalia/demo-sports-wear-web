"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Info, Package } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { ordersService } from "@/services/orders.service";
import type { OrderRecord } from "@/types/api";
import { formatCurrency, formatDate } from "@/utils/format";

function OrderConfirmationInner() {
  const params = useSearchParams();
  const orderNumber = params.get("order") || "";
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    ordersService
      .getOrderByNumber(orderNumber)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="wf-container py-24 text-center text-xs text-[#6b6862]">
        Loading order summary...
      </div>
    );
  }

  return (
    <div className="wf-container py-14 lg:py-20 max-w-3xl mx-auto">
      <div className="text-center space-y-4 mb-10">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#111111] text-white flex items-center justify-center">
          <Check className="w-6 h-6" />
        </div>
        <p className="wf-kicker text-[#6b6862]">
          {order?.persistedToBackend ? "Order Confirmed" : "Demo Order Preview Generated"}
        </p>
        <Headline
          as="h1"
          text={
            order?.persistedToBackend
              ? "Thank you for your order."
              : "Checkout flow completed (Preview Mode)."
          }
          className="text-3xl sm:text-4xl font-medium tracking-tight"
        />
        {order && (
          <p className="text-xs font-mono text-[#4a4844]">
            Reference: {order.orderNumber}
          </p>
        )}
      </div>

      {order && !order.persistedToBackend && (
        <div className="mb-8 border border-[#9e6b34]/35 bg-[#9e6b34]/8 p-4 flex items-start gap-3 text-xs text-[#4a4844]">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#9e6b34]" />
          <p className="leading-relaxed">
            <strong>Transparent Status:</strong> The Express.js backend at <code className="font-mono">localhost:5000/api</code> was unreachable, so no live payment was charged and no MySQL order record was created. This reference is stored locally for demo inspection only.
          </p>
        </div>
      )}

      {order && (
        <div className="border border-[#e5e2dc] p-6 sm:p-8 space-y-6 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-[#eeece7]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6b6862]">
                Status
              </p>
              <p className="font-semibold text-[#111111] mt-1">{order.status}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6b6862]">
                Payment
              </p>
              <p className="font-semibold text-[#111111] mt-1">
                {order.paymentMethod} · {order.paymentStatus}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6b6862]">
                Estimated Delivery
              </p>
              <p className="font-semibold text-[#111111] mt-1">
                {formatDate(order.estimatedDelivery)}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#eeece7]">
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 aspect-[3/4] object-cover object-top bg-[#f2f0eb]"
                  />
                  <div>
                    <p className="font-medium text-[#111111]">{item.name}</p>
                    <p className="text-[#6b6862]">
                      {item.colourName} · {item.size} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-medium">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#e5e2dc] flex justify-between text-sm font-semibold">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href={`/order-tracking?order=${encodeURIComponent(orderNumber)}`}>
          <Button variant="outline">
            <Package className="w-3.5 h-3.5" />
            Track Order
          </Button>
        </Link>
        <Link href="/shop">
          <Button>Continue Shopping</Button>
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-center text-xs text-[#6b6862]">Loading confirmation...</div>}>
      <OrderConfirmationInner />
    </Suspense>
  );
}
