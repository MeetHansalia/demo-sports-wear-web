"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  Ruler,
  Sparkles,
  Star,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { SkeletonCard } from "@/components/common/SkeletonCard";
import { ProductCard } from "@/components/product/ProductCard";
import { LookScrollSection } from "@/components/home/LookScrollSection";
import { SeasonCarousel } from "@/components/home/SeasonCarousel";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { useToast } from "@/contexts/ToastContext";
import { storefrontService } from "@/services/storefront.service";
import type { HomepagePayload, Product } from "@/types/api";
import { cn } from "@/utils/format";

export function HomepageView() {
  const { notify } = useToast();
  const [data, setData] = useState<HomepagePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [activeFabricIndex, setActiveFabricIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  useEffect(() => {
    storefrontService
      .getHomepage()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes("@")) {
      notify("Please enter a valid email address.", "error");
      return;
    }
    try {
      const res = await storefrontService.subscribeNewsletter(
        newsletterEmail,
        "homepage_band",
      );
      setNewsletterDone(true);
      setNewsletterEmail("");
      notify(
        res.__adapterMode === "preview"
          ? "Subscribed in local preview mode."
          : "Welcome to WE FIVE private archive.",
        "success",
      );
    } catch {
      notify("Could not complete signup right now.", "error");
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-16">
        <div className="h-[78vh] min-h-[520px] w-full bg-[#eeece7] animate-pulse" />
        <div className="wf-container grid grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  const activeFabric = data.fabricHighlights[activeFabricIndex] || data.fabricHighlights[0];

  return (
    <div className="overflow-x-clip">
      {/* 1. Primary Hero Banner */}
      <section className="relative h-[80vh] min-h-[560px] max-h-[860px] w-full overflow-hidden bg-[#1e1e1c]">
        <img
          src={data.hero.image}
          alt={data.hero.title}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/62 via-black/28 to-transparent" />
        <div className="wf-container relative z-10 h-full flex flex-col justify-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="wf-kicker text-white/80 mb-4">{data.hero.kicker}</p>
            <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-medium tracking-[-0.025em] leading-[1.03]">
              {data.hero.title}
            </h1>
            <p className="mt-5 text-sm sm:text-base text-white/85 leading-relaxed max-w-md font-light">
              {data.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={data.hero.primaryCta.href}>
                <Button variant="light" size="lg">
                  {data.hero.primaryCta.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              {data.hero.secondaryCta && (
                <Link href={data.hero.secondaryCta.href}>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/75 text-white hover:bg-white hover:text-[#111111]"
                  >
                    {data.hero.secondaryCta.label}
                  </Button>
                </Link>
              )}
            </div>
          </motion.div>
        </div>

        {/* Minimal bottom editorial strip */}
        <div className="hidden sm:block absolute bottom-6 left-0 right-0 z-10">
          <div className="wf-container flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/75">
            <span>Engineered in Recycled Technical Yarns</span>
            <span>Scroll to Explore</span>
          </div>
        </div>
      </section>

      {/* Season collection carousel */}
      <SeasonCarousel />

      {/* 2. Featured Collections */}
      <section className="wf-container py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="wf-kicker text-[#6b6862]">Curated Archive</p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
              Featured Collections
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:opacity-65"
          >
            Explore All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.featuredCollections.map((col, idx) => (
            <motion.div
              key={col.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
            >
              <Link href={col.href} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-[#f2f0eb] relative">
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-white/75">
                      {col.itemCount} Styles
                    </p>
                    <h3 className="text-lg font-medium mt-0.5 flex items-center justify-between">
                      {col.title}
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </h3>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-[#6b6862] leading-relaxed">
                  {col.subtitle}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section className="border-t border-[#e5e2dc] bg-[#faf9f7]">
        <div className="wf-container py-20 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="wf-kicker text-[#6b6862]">Just Landed</p>
              <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:opacity-65"
            >
              View New Drop <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {data.newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      <LookScrollSection
        products={[...data.newArrivals, ...data.bestSellers, ...data.featuredProducts]}
      />

      {/* 4. Promotional Editorial Banner (Athletifreak-inspired visual pacing) */}
      {data.secondaryBanners[0] && (
        <section className="relative h-[500px] sm:h-[580px] w-full overflow-hidden bg-[#2b231e]">
          <img
            src={data.secondaryBanners[0].image}
            alt={data.secondaryBanners[0].title}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/68 via-black/32 to-transparent" />
          <div className="wf-container relative z-10 h-full flex flex-col justify-center text-white">
            <div className="max-w-lg">
              <p className="wf-kicker text-white/80">
                {data.secondaryBanners[0].kicker}
              </p>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight mt-3">
                {data.secondaryBanners[0].title}
              </h2>
              <p className="text-sm text-white/82 mt-4 leading-relaxed max-w-md">
                {data.secondaryBanners[0].subtitle}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={data.secondaryBanners[0].primaryCta.href}>
                  <Button variant="light">
                    {data.secondaryBanners[0].primaryCta.label}
                  </Button>
                </Link>
                {data.secondaryBanners[0].secondaryCta && (
                  <Link href={data.secondaryBanners[0].secondaryCta.href}>
                    <Button
                      variant="outline"
                      className="border-white/70 text-white hover:bg-white hover:text-[#111111]"
                    >
                      {data.secondaryBanners[0].secondaryCta.label}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Best Sellers */}
      <section className="wf-container py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="wf-kicker text-[#6b6862]">Most Worn</p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?sort=best_selling"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:opacity-65"
          >
            Shop Icons <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {data.bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 6. Shop by Activity */}
      <section className="bg-[#111111] text-white">
        <div className="wf-container py-20 lg:py-24">
          <div className="mb-10">
            <p className="wf-kicker text-white/55">Engineered For</p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
              Shop by Activity
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.activities.map((act) => (
              <Link key={act.slug} href={act.href} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-[#1e1e1c] relative">
                  <img
                    src={act.image}
                    alt={act.name}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <h3 className="text-lg font-medium flex items-center justify-between">
                      {act.name}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </h3>
                    <p className="text-xs text-white/75 mt-1.5 leading-relaxed">
                      {act.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Shop by Colour */}
      <section className="wf-container py-20 lg:py-24">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="wf-kicker text-[#6b6862]">Tonal Uniforms</p>
          <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
            Shop by Colour
          </h2>
          <p className="text-xs sm:text-sm text-[#6b6862] mt-2.5">
            A restrained architectural palette designed to pair effortlessly across every drop.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.colourPalette.map((tone) => (
            <Link
              key={tone.slug}
              href={`/shop?colour=${tone.slug}`}
              className="group border border-[#e5e2dc] hover:border-[#111111] transition-colors flex flex-col justify-between overflow-hidden"
            >
              <div
                className="h-44 sm:h-52 w-full transition-transform duration-500 group-hover:scale-[1.02]"
                style={{ backgroundColor: tone.hex }}
              />
              <div className="p-6 flex items-center justify-between bg-white">
                <div>
                  <h3 className="text-base font-medium text-[#111111]">{tone.name}</h3>
                  <p className="text-xs text-[#6b6862] mt-0.5">{tone.tagline}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#111111] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Fabric Technology (with Recharts visualization) */}
      <section className="border-t border-b border-[#e5e2dc] bg-[#f7f6f3]">
        <div className="wf-container py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="wf-kicker text-[#6b6862]">Material Science</p>
              <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
                Fabric Technology
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {data.fabricHighlights.map((fab, idx) => (
                <button
                  key={fab.id}
                  type="button"
                  onClick={() => setActiveFabricIndex(idx)}
                  className={cn(
                    "px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] border transition-colors cursor-pointer",
                    idx === activeFabricIndex
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-[#4a4844] border-[#e5e2dc] hover:border-[#111111]",
                  )}
                >
                  {fab.code}
                </button>
              ))}
            </div>

            <div className="bg-white border border-[#e5e2dc] p-6 sm:p-8 space-y-4">
              <p className="font-mono text-[11px] text-[#6b6862]">{activeFabric.code}</p>
              <h3 className="text-xl font-medium text-[#111111]">{activeFabric.name}</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#4a4844]">
                {activeFabric.summary}
              </p>

              <div className="h-44 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeFabric.metrics}
                    layout="vertical"
                    margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
                  >
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={92}
                      tick={{ fill: "#4a4844", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#f7f6f3" }}
                      contentStyle={{
                        background: "#111111",
                        border: "none",
                        color: "#ffffff",
                        fontSize: 11,
                      }}
                    />
                    <Bar dataKey="value" fill="#111111" barSize={14} radius={[0, 2, 2, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <Link
                href="/fabric-guide"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:underline"
              >
                Read Full Fabric Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] lg:aspect-[4/3] overflow-hidden bg-[#e8e5df]">
              <img
                src="/images/fabric-studio.jpg"
                alt="WE FIVE architectural material studio"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-4 flex items-center justify-between text-[11px] text-[#6b6862]">
              <span>Tested across 50+ studio & endurance hours</span>
              <span>72% Recycled Polyamide</span>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Interactive AI Size Assistant Callout */}
      <section className="wf-container py-20 lg:py-24">
        <div className="border border-[#111111] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 wf-kicker text-[#111111]">
              <Sparkles className="w-3.5 h-3.5" />
              Visual Fit Guidance
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight">
              Tailored precision before your first wear.
            </h2>
            <p className="text-sm text-[#4a4844] leading-relaxed max-w-xl">
              Compare shoulder, chest, waist, and hip ease dynamically across every size using our interactive SVG body illustration powered by garment-level API specs.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/ai-size-assistant">
                <Button size="lg">
                  <Ruler className="w-4 h-4" />
                  Launch AI Size Assistant
                </Button>
              </Link>
              <Link href="/size-guide">
                <Button variant="outline" size="lg">
                  View Size Charts
                </Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 grid grid-cols-5 gap-2 text-center">
            {[
              { label: "Too Tight", color: "#8f3932" },
              { label: "Tight", color: "#9e6b34" },
              { label: "Just Right", color: "#3f5f46" },
              { label: "Loose", color: "#4d6b7a" },
              { label: "Too Loose", color: "#3b4661" },
            ].map((z) => (
              <div key={z.label} className="space-y-2">
                <div className="h-24 w-full" style={{ backgroundColor: z.color }} />
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#4a4844]">
                  {z.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Brand Story */}
      <section className="border-t border-[#e5e2dc] bg-[#faf9f7]">
        <div className="wf-container py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] overflow-hidden bg-[#1a1a18]">
              <img
                src={data.brandStory.image}
                alt="WE FIVE Brand Story"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="wf-kicker text-[#6b6862]">{data.brandStory.kicker}</p>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight leading-[1.08]">
              {data.brandStory.title}
            </h2>
            <p className="font-editorial italic text-2xl text-[#3b312b]">
              &ldquo;Quiet Power Within.&rdquo;
            </p>
            <div className="space-y-4 text-sm text-[#4a4844] leading-relaxed max-w-xl">
              {data.brandStory.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#e5e2dc] max-w-lg">
              {data.brandStory.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl sm:text-3xl font-medium text-[#111111]">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-[#6b6862] mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
            <Link href="/about" className="inline-block pt-2">
              <Button variant="outline">Read Our Story</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Featured Products */}
      <section className="wf-container py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="wf-kicker text-[#6b6862]">Core Essentials</p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
              Featured Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:opacity-65"
          >
            Shop All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6">
          {data.featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 12. Customer Testimonials */}
      <section className="border-t border-[#e5e2dc] bg-[#f7f6f3]">
        <div className="wf-container py-20 lg:py-24">
          <div className="mb-10">
            <p className="wf-kicker text-[#6b6862]">Field Notes</p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
              Worn by Athletes & Architects
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-[#e5e2dc] p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#111111] text-[#111111]" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-[#2c2b28]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-[#f0ede8]">
                  <p className="text-xs font-semibold text-[#111111]">{t.name}</p>
                  <p className="text-[11px] text-[#6b6862]">
                    {t.role} · {t.city}
                  </p>
                  <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#99958e] mt-1.5">
                    {t.productName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Social Gallery */}
      <section className="wf-container py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="wf-kicker text-[#6b6862] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" /> @wefivesportswear
            </p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-1.5">
              In Motion
            </h2>
          </div>
          <Link
            href="/coming-soon"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:underline"
          >
            Preview Upcoming Drop
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {data.socialGallery.map((post) => (
            <Link
              key={post.id}
              href={post.href}
              className="group relative aspect-[3/4] overflow-hidden bg-[#f2f0eb]"
            >
              <img
                src={post.image}
                alt={post.caption}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-colors duration-300 flex flex-col justify-end p-5 text-white opacity-0 group-hover:opacity-100">
                <p className="text-xs font-medium">{post.caption}</p>
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-white/75 mt-1">
                  Shop {post.productTag}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 14. Newsletter Band */}
      <section className="border-t border-[#e5e2dc] bg-[#f7f6f3]">
        <div className="wf-container py-16 lg:py-20 text-center max-w-2xl mx-auto">
          <p className="wf-kicker text-[#6b6862]">Private Access</p>
          <h2 className="text-2xl sm:text-4xl font-medium tracking-tight mt-2">
            Receive 10% off your first uniform.
          </h2>
          <p className="text-xs sm:text-sm text-[#6b6862] mt-3 leading-relaxed">
            Early invitations to archive releases, fabric research dispatches, and studio gatherings. Use code <span className="font-semibold text-[#111111]">QUIET10</span> at checkout.
          </p>
          {newsletterDone ? (
            <div className="mt-7 inline-flex items-center gap-2 px-5 py-3 bg-[#111111] text-white text-xs tracking-[0.12em] uppercase">
              <Check className="w-4 h-4 text-[#8eb395]" />
              You&apos;re on the private list
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 h-11 px-4 bg-white border border-[#e5e2dc] text-xs outline-none focus:border-[#111111]"
              />
              <Button type="submit">Subscribe</Button>
            </form>
          )}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
