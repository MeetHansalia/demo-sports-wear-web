"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { ordersService } from "@/services/orders.service";
import type { OrderRecord } from "@/types/api";
import { formatCurrency, formatDate } from "@/utils/format";

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersService
      .getOrders()
      .then((res) => setOrders(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="wf-container py-12 lg:py-16 max-w-4xl mx-auto">
      <div className="border-b border-[#e5e2dc] pb-6 mb-10">
        <p className="wf-kicker text-[#6b6862]">Account Archive</p>
        <Headline as="h1" text="Order History" className="text-3xl sm:text-4xl font-medium tracking-tight mt-1" />
      </div>

      {loading ? (
        <p className="text-xs text-[#6b6862]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-12 text-center">
          <p className="text-sm">No orders found.</p>
          <Link href="/shop" className="inline-block mt-4">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order.orderNumber} className="border border-[#e5e2dc] p-6 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#eeece7]">
                <div>
                  <p className="font-mono font-semibold text-sm">{order.orderNumber}</p>
                  <p className="text-[#6b6862]">
                    Placed {formatDate(order.createdAt)} · {order.status}
                  </p>
                </div>
                <p className="text-base font-semibold">{formatCurrency(order.total)}</p>
              </div>
              <div className="flex flex-wrap gap-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 aspect-[3/4] object-cover object-top bg-[#f2f0eb]"
                    />
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-[#6b6862]">
                        {item.colourName} · {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2.5 pt-1">
                <Link href={`/order-tracking?order=${order.orderNumber}`}>
                  <Button size="sm" variant="outline">Track</Button>
                </Link>
                <Link href={`/returns?order=${order.orderNumber}`}>
                  <Button size="sm" variant="ghost">Return / Exchange</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
