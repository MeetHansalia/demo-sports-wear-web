"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import { useWishlist } from "@/contexts/WishlistContext";
import type { GarmentSize, Product } from "@/types/api";
import { cn, formatCurrency } from "@/utils/format";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { notify } = useToast();

  const [colourIndex, setColourIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  const activeColour = product.colours[colourIndex] || product.colours[0];
  const displayImage =
    hovered && activeColour?.hoverImage
      ? activeColour.hoverImage
      : activeColour?.image || "/images/prod-w-legging-black.jpg";
  const wishlisted = hasItem(product.id);

  const handleQuickAdd = async (e: React.MouseEvent, size: GarmentSize) => {
    e.preventDefault();
    e.stopPropagation();
    await addItem({
      product,
      colourSlug: activeColour.slug,
      size,
      quantity: 1,
      openDrawer: true,
    });
    notify(`Added ${product.name} (${size}) to bag`, "success");
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleItem(product.id);
    notify(
      wishlisted ? "Removed from wishlist" : `Saved ${product.name} to wishlist`,
    );
  };

  return (
    <article
      data-bag-origin=""
      className="group relative flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f2f0eb]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={`${product.name} in ${activeColour?.name || "default"}`}
            className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left badges */}
        {product.badges.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
            {product.badges.slice(0, 2).map((badge) => (
              <span
                key={badge}
                className={cn(
                  "px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em]",
                  badge === "Sale"
                    ? "bg-[#8f3932] text-white"
                    : badge === "Limited"
                      ? "bg-[#111111] text-white"
                      : "bg-white/92 backdrop-blur-sm text-[#111111]",
                )}
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        {/* Top-right actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="w-8 h-8 rounded-full bg-white/92 backdrop-blur-sm flex items-center justify-center text-[#111111] hover:bg-white transition-colors shadow-xs cursor-pointer"
          >
            <Heart
              className={cn(
                "w-3.5 h-3.5 stroke-[1.7]",
                wishlisted && "fill-[#111111]",
              )}
            />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="w-8 h-8 rounded-full bg-white/92 backdrop-blur-sm flex items-center justify-center text-[#111111] hover:bg-white transition-all shadow-xs opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 stroke-[1.7]" />
            </button>
          )}
        </div>

        {/* Hover Quick-Add Bar (Lululemon / LSKD inspired) */}
        <div className="hidden sm:block absolute inset-x-2.5 bottom-2.5 bg-white/95 backdrop-blur-sm border border-[#e5e2dc]/80 px-2.5 py-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862]">
              Quick Add
            </span>
            <Plus className="w-3 h-3 text-[#6b6862]" />
          </div>
          <div className="flex flex-wrap gap-1">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={(e) => void handleQuickAdd(e, size)}
                className="flex-1 min-w-[30px] h-7 text-[10.5px] font-semibold text-[#111111] border border-[#e5e2dc] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-pointer"
              >
                {size === "ONE SIZE" ? "OS" : size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="text-[13px] font-medium text-[#111111] leading-snug hover:underline underline-offset-4 line-clamp-1"
          >
            {product.name}
          </Link>
          <div className="text-right shrink-0">
            <p className="text-[12.5px] font-medium text-[#111111]">
              {formatCurrency(product.price, product.currency)}
            </p>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <p className="text-[11px] text-[#99958e] line-through leading-none mt-0.5">
                {formatCurrency(product.compareAtPrice, product.currency)}
              </p>
            )}
          </div>
        </div>

        <p className="text-[11px] text-[#6b6862] line-clamp-1">{product.subtitle}</p>

        {/* Colour swatches */}
        <div className="flex items-center gap-2 pt-1">
          {product.colours.map((colour, idx) => (
            <button
              key={colour.slug}
              type="button"
              onClick={() => setColourIndex(idx)}
              aria-label={`Select colour ${colour.name}`}
              title={colour.name}
              className={cn(
                "w-4 h-4 rounded-full p-[2px] border transition-colors cursor-pointer",
                idx === colourIndex ? "border-[#111111]" : "border-transparent hover:border-[#cfc9bf]",
              )}
            >
              <span
                className="block w-full h-full rounded-full border border-black/10"
                style={{ backgroundColor: colour.hex }}
              />
            </button>
          ))}
          <span className="text-[10.5px] text-[#99958e] ml-0.5">
            {activeColour?.name}
          </span>
        </div>
      </div>
    </article>
  );
}
