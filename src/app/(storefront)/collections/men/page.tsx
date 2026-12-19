import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductListingView } from "@/components/product/ProductListingView";

export const metadata: Metadata = {
  title: "Men's Collection",
  description: "Weather-shielded outerwear, tailored tech trousers, and Pace Lab running wear.",
};

export default function MensCollectionPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-xs text-[#6b6862]">Loading Men&apos;s collection...</div>}>
      <ProductListingView
        title="Men's Collection"
        subtitle="Structured minimalism calibrated for strength, pace, and daily transit."
        heroImage="/images/hero-men.jpg"
        lockedGender="men"
      />
    </Suspense>
  );
}
