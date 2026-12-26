"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { FeatureHotspots } from "@/components/fx/FeatureHotspots";
import { Headline } from "@/components/fx/Headline";
import { ProductViewer } from "@/components/fx/ProductViewer";
import { RiveSlot } from "@/components/fx/RiveSlot";
import { StickyBuyBar } from "@/components/fx/StickyBuyBar";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/contexts/ToastContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { productsService } from "@/services/products.service";
import type { GarmentSize, Product, ProductReview } from "@/types/api";
import { cn, formatCurrency, formatDate } from "@/utils/format";

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(3, "Enter a short headline"),
  comment: z.string().min(12, "Share at least a sentence about fit and feel"),
  sizePurchased: z.string(),
  fitFeedback: z.enum(["Runs Small", "True to Size", "Runs Large"]),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

export function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { hasItem, toggleItem } = useWishlist();
  const { notify } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [completeLook, setCompleteLook] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedColour, setSelectedColour] = useState("");
  const [selectedSize, setSelectedSize] = useState<GarmentSize>("M");
  const [quantity, setQuantity] = useState(1);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string>("description");
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      sizePurchased: "M",
      fitFeedback: "True to Size",
    },
  });

  useEffect(() => {
    setLoading(true);
    Promise.all([
      productsService.getBySlug(slug),
      productsService.getRelated(slug),
      productsService.getCompleteTheLook(slug),
      productsService.getReviews(slug),
    ])
      .then(([prodRes, relRes, lookRes, revRes]) => {
        const p = prodRes.data;
        setProduct(p);
        if (p) {
          setSelectedColour(p.colours[0]?.slug || "");
          setSelectedSize(
            p.sizes.includes("M") ? "M" : p.sizes[0] || "ONE SIZE",
          );
        }
        setRelated(relRes.data || []);
        setCompleteLook(lookRes.data || []);
        setReviews(revRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="wf-container py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
        <div className="lg:col-span-7 aspect-[4/5] bg-[#eeece7]" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-4 w-32 bg-[#eeece7]" />
          <div className="h-9 w-3/4 bg-[#eeece7]" />
          <div className="h-6 w-24 bg-[#eeece7]" />
          <div className="h-28 w-full bg-[#eeece7]" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="wf-container py-28 text-center">
        <h1 className="text-2xl font-medium">Piece Not Found</h1>
        <p className="text-sm text-[#6b6862] mt-2">
          This archive piece may have moved or sold out.
        </p>
        <Link href="/shop" className="inline-block mt-6">
          <Button>Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const activeColour =
    product.colours.find((c) => c.slug === selectedColour) || product.colours[0];
  const filteredMedia = product.media.filter(
    (m) => !m.colourSlug || m.colourSlug === activeColour.slug,
  );
  const gallery = filteredMedia.length > 0 ? filteredMedia : product.media;
  const activeMedia = gallery[activeMediaIndex] || gallery[0];
  const activeVariant =
    product.variants.find(
      (v) => v.colourSlug === activeColour.slug && v.size === selectedSize,
    ) || product.variants[0];
  const wishlisted = hasItem(product.id);

  const handleAddToCart = async (goCheckout = false) => {
    await addItem({
      product,
      colourSlug: activeColour.slug,
      size: selectedSize,
      quantity,
      openDrawer: !goCheckout,
    });
    if (goCheckout) {
      router.push("/checkout");
    } else {
      notify(`Added ${product.name} (${selectedSize}) to bag`, "success");
    }
  };

  const onSubmitReview = async (values: ReviewFormValues) => {
    const res = await productsService.submitReview(product.slug, {
      ...values,
      sizePurchased: values.sizePurchased as GarmentSize,
    });
    setReviews((prev) => [res.data, ...prev]);
    setReviewOpen(false);
    reset();
    notify(
      res.__adapterMode === "preview"
        ? "Review added in local preview mode."
        : "Thank you — your verified review has been published.",
      "success",
    );
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="border-b border-[#f0ede8]">
        <div className="wf-container py-3.5 text-[11px] text-[#6b6862] flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-[#111111]">Home</Link>
          <span>/</span>
          <Link
            href={product.gender === "accessories" ? "/category/bags" : `/collections/${product.gender}`}
            className="hover:text-[#111111] capitalize"
          >
            {product.gender}
          </Link>
          <span>/</span>
          <Link href={`/category/${product.categorySlug}`} className="hover:text-[#111111]">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#111111]">{product.name}</span>
        </div>
      </div>

      {/* Main PDP Split */}
      <section className="wf-container py-8 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3.5">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
            {gallery.map((media, idx) => (
              <button
                key={media.id}
                type="button"
                onClick={() => setActiveMediaIndex(idx)}
                className={cn(
                  "aspect-[3/4] w-16 sm:w-full overflow-hidden bg-[#f2f0eb] border shrink-0 cursor-pointer transition-colors",
                  idx === activeMediaIndex
                    ? "border-[#111111]"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <img
                  src={media.type === "video" ? media.poster || media.url : media.url}
                  alt={media.alt}
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>

          {/* Primary Zoomable Image */}
          <div className="flex-1 relative" data-bag-origin="">
            <div
              className="aspect-[3/4] w-full overflow-hidden bg-[#f2f0eb] relative cursor-zoom-in"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setZoomPos({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              onMouseLeave={() => setZoomPos(null)}
            >
              {activeMedia?.type === "video" ? (
                <video
                  src={activeMedia.url}
                  poster={activeMedia.poster}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={activeMedia?.url || activeColour?.image}
                  alt={activeMedia?.alt || product.name}
                  className="w-full h-full object-cover object-top transition-transform duration-150"
                  style={
                    zoomPos
                      ? {
                          transform: "scale(1.85)",
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        }
                      : undefined
                  }
                />
              )}
              <div className="absolute bottom-4 right-4 bg-white/85 backdrop-blur px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 pointer-events-none">
                <ZoomIn className="w-3 h-3" /> Hover to zoom
              </div>
              <FeatureHotspots
                items={[
                  product.fabric.name,
                  ...product.highlights,
                ]}
              />
            </div>
            <p className="text-[11px] text-[#6b6862] mt-2.5">{product.modelInfo}</p>
            <ProductViewer
              slug={product.slug}
              image={activeMedia?.url || activeColour?.image || ""}
              name={product.name}
            />
          </div>
        </div>

        {/* Purchase Panel */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[128px] space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="wf-kicker text-[#6b6862]">
                  {product.collection}
                </span>
                <span className="text-[10.5px] font-mono text-[#99958e]">
                  SKU: {activeVariant?.sku || product.sku}
                </span>
              </div>
              <Headline
                as="h1"
                text={product.name}
                className="text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]"
              />
              <p className="text-xs sm:text-sm text-[#6b6862] mt-1.5">
                {product.subtitle}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xl font-medium text-[#111111]">
                    {formatCurrency(product.price, product.currency)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <>
                      <span className="text-sm text-[#99958e] line-through">
                        {formatCurrency(product.compareAtPrice, product.currency)}
                      </span>
                      {product.discountPercent && (
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8f3932]">
                          Save {product.discountPercent}%
                        </span>
                      )}
                    </>
                  )}
                </div>
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1 text-xs text-[#4a4844] hover:text-[#111111]"
                >
                  <Star className="w-3.5 h-3.5 fill-[#111111] text-[#111111]" />
                  <span className="font-medium">{product.rating}</span>
                  <span className="text-[#99958e]">({product.reviewCount})</span>
                </a>
              </div>
            </div>

            {/* Colour */}
            <div className="pt-2 border-t border-[#eeece7]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862] mb-2.5">
                Colour: <span className="text-[#111111]">{activeColour.name}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.colours.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setSelectedColour(c.slug);
                      setActiveMediaIndex(0);
                    }}
                    className={cn(
                      "w-8 h-8 rounded-full p-[3px] border transition-colors cursor-pointer",
                      c.slug === activeColour.slug
                        ? "border-[#111111]"
                        : "border-[#e5e2dc] hover:border-[#99958e]",
                    )}
                    aria-label={c.name}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-black/10"
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862]">
                  Size: <span className="text-[#111111]">{selectedSize}</span>
                </p>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSizeChartOpen(true)}
                    className="text-[11px] text-[#4a4844] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
                  >
                    Size Chart
                  </button>
                  {product.supportsFittingAssistant && (
                    <Link
                      href={`/ai-size-assistant?product=${product.slug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111111] hover:opacity-70"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      AI Fit Assistant
                    </Link>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => {
                  const v = product.variants.find(
                    (vr) => vr.colourSlug === activeColour.slug && vr.size === size,
                  );
                  const out = v ? v.stock <= 0 : false;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={out}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "h-11 text-xs font-medium border transition-colors cursor-pointer disabled:opacity-35 disabled:line-through",
                        selectedSize === size
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "bg-white text-[#111111] border-[#e5e2dc] hover:border-[#111111]",
                      )}
                    >
                      {size === "ONE SIZE" ? "OS" : size}
                    </button>
                  );
                })}
              </div>

              {/* Stock */}
              <p className="text-[11px] mt-2 flex items-center gap-1.5 text-[#4a5a4e]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4a5a4e]" />
                {activeVariant && activeVariant.stock <= 5
                  ? `Only ${activeVariant.stock} remaining in ${activeColour.name} / ${selectedSize}`
                  : "In stock — dispatches within 24 hours"}
              </p>
            </div>

            {/* AI Size Assistant CTA Card */}
            {product.supportsFittingAssistant && (
              <Link
                href={`/ai-size-assistant?product=${product.slug}`}
                className="flex items-center justify-between p-4 bg-[#f7f6f3] border border-[#e5e2dc] hover:border-[#111111] transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white border border-[#e5e2dc] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#111111]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#111111]">
                      Unsure about your size?
                    </p>
                    <p className="text-[11px] text-[#6b6862]">
                      Compare shoulder, chest, waist & hip fit on our interactive body guide
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] shrink-0 group-hover:underline">
                  Launch
                </span>
              </Link>
            )}

            {/* Qty + Actions */}
            <div className="space-y-2.5">
              <div className="flex gap-2.5">
                <div className="inline-flex items-center border border-[#e5e2dc] h-12 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-full flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-full flex items-center justify-center hover:bg-[#f7f6f3] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="relative flex-1">
                  <div className="pointer-events-none absolute -left-1 -top-1 h-8 w-8 opacity-80">
                    <RiveSlot
                      src="/rive/add-to-cart.riv"
                      label="Add to cart icon"
                      fallback={<span className="sr-only">Add to cart</span>}
                    />
                  </div>
                  <Button
                    size="lg"
                    fullWidth
                    className="h-12"
                    onClick={() => void handleAddToCart(false)}
                  >
                    Add to Bag — {formatCurrency(product.price * quantity)}
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleItem(product.id)}
                  aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className="w-12 h-12 shrink-0 border border-[#e5e2dc] hover:border-[#111111] flex items-center justify-center cursor-pointer"
                >
                  <Heart className={cn("w-4 h-4", wishlisted && "fill-[#111111]")} />
                </button>
              </div>

              <Button
                variant="outline"
                fullWidth
                className="h-11"
                onClick={() => void handleAddToCart(true)}
              >
                Buy Now
              </Button>
            </div>

            {/* Trust strip */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-[#4a4844]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#6b6862]" />
                <span>Free express shipping ₹3,999+</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6b6862]" />
                <span>30-day complimentary exchange</span>
              </div>
            </div>

            {/* Accordions */}
            <div className="border-t border-[#e5e2dc] divide-y divide-[#e5e2dc]">
              {[
                {
                  id: "description",
                  title: "Overview & Design Notes",
                  content: (
                    <div className="space-y-3 text-xs leading-relaxed text-[#4a4844]">
                      <p>{product.description}</p>
                      <ul className="space-y-1.5">
                        {product.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#111111] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                },
                {
                  id: "fabric",
                  title: `Fabric Technology · ${product.fabric.name}`,
                  content: (
                    <div className="space-y-2.5 text-xs text-[#4a4844]">
                      <p className="leading-relaxed">{product.fabric.description}</p>
                      <div className="grid grid-cols-2 gap-y-2 pt-2 text-[11px]">
                        <span className="text-[#6b6862]">Composition</span>
                        <span className="text-[#111111]">{product.fabric.composition}</span>
                        <span className="text-[#6b6862]">Weight</span>
                        <span className="text-[#111111]">{product.fabric.weightGsm} GSM</span>
                        <span className="text-[#6b6862]">Stretch</span>
                        <span className="text-[#111111]">{product.fabric.stretch}</span>
                        <span className="text-[#6b6862]">Compression</span>
                        <span className="text-[#111111]">{product.fabric.compression}</span>
                      </div>
                    </div>
                  ),
                },
                {
                  id: "fit",
                  title: `Fit Information · ${product.fit}`,
                  content: (
                    <p className="text-xs leading-relaxed text-[#4a4844]">
                      {product.fitNotes} {product.modelInfo}
                    </p>
                  ),
                },
                {
                  id: "care",
                  title: "Washing & Care",
                  content: (
                    <ul className="space-y-1.5 text-xs text-[#4a4844] list-disc pl-4">
                      {product.washingInstructions.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  ),
                },
              ].map((section) => (
                <div key={section.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(openAccordion === section.id ? "" : section.id)
                    }
                    className="w-full py-4 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 transition-transform text-[#6b6862]",
                        openAccordion === section.id && "rotate-180",
                      )}
                    />
                  </button>
                  {openAccordion === section.id && (
                    <div className="pb-5">{section.content}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Complete the Look */}
      {completeLook.length > 0 && (
        <section className="border-t border-[#e5e2dc] bg-[#f7f6f3]">
          <div className="wf-container py-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="wf-kicker text-[#6b6862]">Editorial Pairing</p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mt-1">
                  Complete the Look
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {completeLook.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section id="reviews" className="wf-container py-16 border-t border-[#e5e2dc]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="wf-kicker text-[#6b6862]">Verified Athletes</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mt-1">
              Customer Reviews
            </h2>
            <div className="flex items-center gap-2 mt-2 text-xs text-[#4a4844]">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={cn(
                      "w-3.5 h-3.5",
                      i <= Math.round(product.rating)
                        ? "fill-[#111111] text-[#111111]"
                        : "text-[#cfc9bf]",
                    )}
                  />
                ))}
              </div>
              <span className="font-semibold">{product.rating} / 5</span>
              <span className="text-[#99958e]">
                ({product.reviewCount + reviews.length} ratings)
              </span>
            </div>
          </div>
          <Button variant="outline" onClick={() => setReviewOpen(true)}>
            Write a Review
          </Button>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-[#f7f6f3] border border-[#e5e2dc] p-10 text-center">
            <p className="text-sm text-[#4a4844]">
              No written reviews loaded for this piece yet. Be the first to share fit notes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="border border-[#e5e2dc] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={cn(
                          "w-3 h-3",
                          i <= rev.rating
                            ? "fill-[#111111] text-[#111111]"
                            : "text-[#cfc9bf]",
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#99958e]">
                    {formatDate(rev.createdAt)}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#111111]">{rev.title}</h3>
                <p className="text-xs leading-relaxed text-[#4a4844]">{rev.comment}</p>
                <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#6b6862]">
                  <span className="font-medium text-[#111111]">{rev.author}</span>
                  {rev.verified && <span className="text-[#4a5a4e]">Verified Buyer</span>}
                  <span>Size: {rev.sizePurchased}</span>
                  <span>Fit: {rev.fitFeedback}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="wf-container py-16 border-t border-[#e5e2dc]">
          <p className="wf-kicker text-[#6b6862]">Explore More</p>
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mt-1 mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Size Chart Modal */}
      <Modal
        open={sizeChartOpen}
        onClose={() => setSizeChartOpen(false)}
        title={`Size Guide — ${product.name}`}
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#6b6862]">
            All measurements are in centimetres (cm). For personalized zone-by-zone mapping, use the{" "}
            <Link
              href={`/ai-size-assistant?product=${product.slug}`}
              className="underline text-[#111111]"
            >
              AI Size Assistant
            </Link>
            .
          </p>
          <div className="overflow-x-auto border border-[#e5e2dc]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f7f6f3] text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862]">
                <tr>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Chest / Width</th>
                  <th className="px-4 py-3">Waist / Height</th>
                  <th className="px-4 py-3">Hip / Depth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eeece7]">
                {product.sizeChart.map((row) => (
                  <tr key={row.size}>
                    <td className="px-4 py-3 font-semibold">{row.size}</td>
                    <td className="px-4 py-3">{row.chestCm}</td>
                    <td className="px-4 py-3">{row.waistCm}</td>
                    <td className="px-4 py-3">{row.hipCm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      {/* Write Review Modal */}
      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Submit a Review"
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmitReview)} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold uppercase tracking-[0.12em] text-[10px] mb-1.5">
                Rating (1–5)
              </label>
              <select
                {...register("rating", { valueAsNumber: true })}
                className="w-full h-10 px-3 border border-[#e5e2dc] bg-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold uppercase tracking-[0.12em] text-[10px] mb-1.5">
                Size Purchased
              </label>
              <select
                {...register("sizePurchased")}
                className="w-full h-10 px-3 border border-[#e5e2dc] bg-white"
              >
                {product.sizes.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-[0.12em] text-[10px] mb-1.5">
              Fit Feedback
            </label>
            <select
              {...register("fitFeedback")}
              className="w-full h-10 px-3 border border-[#e5e2dc] bg-white"
            >
              <option value="Runs Small">Runs Small</option>
              <option value="True to Size">True to Size</option>
              <option value="Runs Large">Runs Large</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-[0.12em] text-[10px] mb-1.5">
              Headline
            </label>
            <input
              type="text"
              {...register("title")}
              placeholder="e.g. Clean matte compression"
              className="w-full h-10 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
            />
            {errors.title && (
              <p className="text-[#8f3932] mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block font-semibold uppercase tracking-[0.12em] text-[10px] mb-1.5">
              Review
            </label>
            <textarea
              rows={4}
              {...register("comment")}
              placeholder="Share how this piece performed in training, studio, or travel..."
              className="w-full p-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
            />
            {errors.comment && (
              <p className="text-[#8f3932] mt-1">{errors.comment.message}</p>
            )}
          </div>

          <Button type="submit" fullWidth loading={isSubmitting}>
            Publish Review
          </Button>
        </form>
      </Modal>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <StickyBuyBar
        label={product.name}
        priceLabel={formatCurrency(product.price * quantity)}
        onAdd={() => void handleAddToCart(false)}
      />
    </div>
  );
}
