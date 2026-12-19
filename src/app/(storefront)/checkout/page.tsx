import React from "react";
import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your WE FIVE Sportswear order.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
