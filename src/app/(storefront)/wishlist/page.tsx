"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/common/Button";
import { SkeletonCard } from "@/components/common/SkeletonCard";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { AutoGrid } from "@/components/fx/AutoGrid";
import { Headline } from "@/components/fx/Headline";
import { TiltCard } from "@/components/fx/TiltCard";
import { useWishlist } from "@/contexts/WishlistContext";
import { productsService } from "@/services/products.service";
import type { Product } from "@/types/api";

export default function WishlistPage() {
  const { wishlistIds } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    setLoading(true);
    productsService
      .list({ limit: 50 })
      .then((res) => {
        setProducts((res.data || []).filter((p) => wishlistIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="wf-container py-12 lg:py-16">
      <div className="border-b border-[#e5e2dc] pb-6 mb-10 flex items-end justify-between gap-4">
        <div>
          <p className="wf-kicker text-[#6b6862]">Saved Pieces</p>
          <Headline
            as="h1"
            text={`Wishlist (${wishlistIds.length})`}
            className="text-3xl sm:text-4xl font-medium tracking-tight mt-1"
          />
        </div>
        <Link href="/shop" className="text-[11px] font-semibold uppercase tracking-[0.16em] hover:underline">
          Continue Shopping
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border border-[#e5e2dc] bg-[#f7f6f3] py-20 px-6 text-center">
          <Heart className="w-10 h-10 text-[#cfc9bf] stroke-[1.2] mx-auto mb-4" />
          <h2 className="text-lg font-medium text-[#111111]">Your wishlist is empty</h2>
          <p className="text-xs text-[#6b6862] mt-2 max-w-sm mx-auto">
            Tap the heart icon on any piece to curate your personal WE FIVE uniform.
          </p>
          <Link href="/shop" className="inline-block mt-6">
            <Button>Explore Collection</Button>
          </Link>
        </div>
      ) : (
        <AutoGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {products.map((product) => (
            <TiltCard key={product.id}>
              <ProductCard
                product={product}
                onQuickView={setQuickViewProduct}
              />
            </TiltCard>
          ))}
        </AutoGrid>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
