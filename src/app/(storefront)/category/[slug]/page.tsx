import React, { Suspense } from "react";
import { ProductListingView } from "@/components/product/ProductListingView";

const CATEGORY_LABELS: Record<string, { title: string; subtitle: string }> = {
  leggings: {
    title: "Leggings",
    subtitle: "High-recovery matte interlock bottoms designed with zero front rise seam.",
  },
  "sports-bras": {
    title: "Sports Bras",
    subtitle: "Architectural strap engineering across light and medium studio support.",
  },
  tops: {
    title: "Tops & Tanks",
    subtitle: "Sculpting shelf-bra crops and breathable studio silhouettes.",
  },
  sets: {
    title: "Matching Sets",
    subtitle: "Curated tonal uniforms crafted in mineral-dyed Italian interlock.",
  },
  outerwear: {
    title: "Outerwear",
    subtitle: "Weather-shielded DWR shells and structured half-zip pullovers.",
  },
  bottoms: {
    title: "Bottoms & Trousers",
    subtitle: "Tailored four-way stretch woven pants for training and daily commute.",
  },
  shorts: {
    title: "Running Shorts",
    subtitle: "Ultralight laser-bonded shells with bounce-free compression liners.",
  },
  bags: {
    title: "Bags & Accessories",
    subtitle: "Ballistic recycled nylon transit bags with tonal matte hardware.",
  },
};

async function CategoryContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const info = CATEGORY_LABELS[slug] || {
    title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    subtitle: "Filtered archive pieces from WE FIVE Sportswear.",
  };
  return (
    <ProductListingView
      title={info.title}
      subtitle={info.subtitle}
      lockedCategory={slug}
    />
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-xs text-[#6b6862]">Loading category...</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
