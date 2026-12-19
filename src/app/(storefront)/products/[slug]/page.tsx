import React, { Suspense } from "react";
import { ProductDetailView } from "@/components/product/ProductDetailView";

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="wf-container py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-7 aspect-[4/5] bg-[#eeece7]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-[#eeece7]" />
            <div className="h-9 w-3/4 bg-[#eeece7]" />
            <div className="h-6 w-24 bg-[#eeece7]" />
          </div>
        </div>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
