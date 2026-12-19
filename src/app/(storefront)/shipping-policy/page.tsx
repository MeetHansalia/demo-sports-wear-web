import React from "react";
import type { Metadata } from "next";
import { PolicyLayout } from "@/components/common/PolicyLayout";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      sections={[
        {
          heading: "1. Dispatch Time",
          body: "In-stock archive orders placed before 2:00 PM IST Monday–Saturday are inspected and dispatched within 24 hours from our Mumbai Central Studio Hub.",
        },
        {
          heading: "2. Shipping Rates",
          body: "Express ground delivery is complimentary on orders above ₹3,999. Orders below ₹3,999 carry a flat ₹199 fee. Priority Air Courier (1–2 business days) is available for ₹349.",
        },
        {
          heading: "3. Flagship Pickup",
          body: "Mumbai clients may select complimentary same-day studio pickup at our Pali Hill flagship, ready within 4 hours of confirmation.",
        },
        {
          heading: "4. Order Tracking",
          body: "Once dispatched, courier telemetry and AWB tracking numbers are sent via email and visible live inside /order-tracking.",
        },
      ]}
    />
  );
}
