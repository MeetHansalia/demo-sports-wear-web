import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductListingView } from "@/components/product/ProductListingView";

export const metadata: Metadata = {
  title: "Women's Collection",
  description: "Zero-seam matte interlock leggings, sculptural bras, and architectural studio layers.",
};

export default function WomensCollectionPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-xs text-[#6b6862]">Loading Women&apos;s collection...</div>}>
      <ProductListingView
        title="Women's Collection"
        subtitle="Second-skin matte compression and tonal studio warmth engineered for composed movement."
        heroImage="/images/hero-women.jpg"
        lockedGender="women"
      />
    </Suspense>
  );
}
