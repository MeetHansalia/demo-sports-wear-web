"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Ruler, Star } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import { useWishlist } from "@/contexts/WishlistContext";
import type { GarmentSize, Product } from "@/types/api";
import { cn, formatCurrency } from "@/utils/format";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { notify } = useToast();

  const [selectedColour, setSelectedColour] = useState("");
  const [selectedSize, setSelectedSize] = useState<GarmentSize>("M");

  useEffect(() => {
    if (!product) return;
    setSelectedColour(product.colours[0]?.slug || "");
    setSelectedSize(
      product.sizes.includes("M") ? "M" : product.sizes[0] || "ONE SIZE",
    );
  }, [product]);

  if (!product) return null;

  const activeColour =
    product.colours.find((c) => c.slug === selectedColour) || product.colours[0];
  const wishlisted = hasItem(product.id);

  const handleAdd = async () => {
    await addItem({
      product,
      colourSlug: activeColour.slug,
      size: selectedSize,
      quantity: 1,
      openDrawer: true,
    });
    notify(`Added ${product.name} (${selectedSize}) to bag`, "success");
    onClose();
  };

  return (
    <Modal open={Boolean(product)} onClose={onClose} title="Quick View" size="lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        <div className="aspect-[3/4] bg-[#f2f0eb] overflow-hidden" data-bag-origin="">
          <img
            src={activeColour?.image}
            alt={product.name}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="wf-kicker text-[#6b6862]">{product.collection}</p>
              <h3 className="text-xl font-medium text-[#111111] mt-1">
                {product.name}
              </h3>
              <p className="text-xs text-[#6b6862] mt-1">{product.subtitle}</p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2.5">
                <span className="text-lg font-medium text-[#111111]">
                  {formatCurrency(product.price, product.currency)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-xs text-[#99958e] line-through">
                    {formatCurrency(product.compareAtPrice, product.currency)}
                  </span>
                )}
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-[#4a4844]">
                <Star className="w-3.5 h-3.5 fill-[#111111] text-[#111111]" />
                <span className="font-medium">{product.rating}</span>
                <span className="text-[#99958e]">({product.reviewCount})</span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#4a4844]">
              {product.description}
            </p>

            {/* Colour */}
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862] mb-2">
                Colour: <span className="text-[#111111]">{activeColour?.name}</span>
              </p>
              <div className="flex gap-2">
                {product.colours.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setSelectedColour(c.slug)}
                    className={cn(
                      "w-7 h-7 rounded-full p-[2px] border cursor-pointer",
                      c.slug === activeColour.slug
                        ? "border-[#111111]"
                        : "border-[#e5e2dc]",
                    )}
                    aria-label={c.name}
                  >
                    <span
                      className="block w-full h-full rounded-full"
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862]">
                  Size: <span className="text-[#111111]">{selectedSize}</span>
                </p>
                {product.supportsFittingAssistant && (
                  <Link
                    href={`/ai-size-assistant?product=${product.slug}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#111111] hover:underline"
                  >
                    <Ruler className="w-3 h-3" />
                    AI Size Assistant
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "h-10 text-xs font-medium border transition-colors cursor-pointer",
                      selectedSize === size
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#111111] border-[#e5e2dc] hover:border-[#111111]",
                    )}
                  >
                    {size === "ONE SIZE" ? "OS" : size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-6">
            <div className="flex gap-2.5">
              <Button fullWidth onClick={() => void handleAdd()}>
                Add to Bag
              </Button>
              <button
                type="button"
                onClick={() => void toggleItem(product.id)}
                aria-label="Toggle wishlist"
                className="w-11 h-11 shrink-0 border border-[#111111] flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
              >
                <Heart className={cn("w-4 h-4", wishlisted && "fill-[#111111]")} />
              </button>
            </div>
            <Link
              href={`/products/${product.slug}`}
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4a4844] hover:text-[#111111]"
            >
              View Full Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
