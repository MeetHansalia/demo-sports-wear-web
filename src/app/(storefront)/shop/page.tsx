import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductListingView } from "@/components/product/ProductListingView";

export const metadata: Metadata = {
  title: "Shop All",
  description: "Explore WE FIVE Sportswear technical apparel, outerwear, and transit bags.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-xs text-[#6b6862]">Loading catalog...</div>}>
      <ProductListingView
        title="Shop All Archive"
        subtitle="Architectural silhouettes across women's, men's, and transit essentials. Filter by gender, size, colour, fit, or price."
      />
    </Suspense>
  );
}
