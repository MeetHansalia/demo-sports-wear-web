"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/common/Button";
import { ProductListingView } from "@/components/product/ProductListingView";

function SearchInner() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") || "";
  const [input, setInput] = useState(q);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(input.trim())}`);
  };

  return (
    <div>
      <div className="border-b border-[#e5e2dc] bg-white">
        <div className="wf-container py-6">
          <form onSubmit={onSubmit} className="flex gap-2.5 max-w-xl">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-[#6b6862] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search products, fabrics, or collections..."
                className="w-full h-11 pl-10 pr-4 border border-[#e5e2dc] text-xs outline-none focus:border-[#111111]"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </div>
      </div>

      <ProductListingView
        title={q ? `Search: "${q}"` : "Search Archive"}
        subtitle={
          q
            ? `Showing matches across products, categories, and collections for "${q}".`
            : "Enter a keyword to search the WE FIVE Sportswear catalog."
        }
        initialQuery={q}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-xs text-[#6b6862]">Loading search...</div>}>
      <SearchInner />
    </Suspense>
  );
}
