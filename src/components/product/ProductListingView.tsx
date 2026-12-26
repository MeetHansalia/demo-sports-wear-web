"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/common/Button";
import { SkeletonCard } from "@/components/common/SkeletonCard";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { AutoGrid } from "@/components/fx/AutoGrid";
import { FilterStagger } from "@/components/fx/FilterStagger";
import { Headline } from "@/components/fx/Headline";
import { TiltCard } from "@/components/fx/TiltCard";
import { productsService } from "@/services/products.service";
import type {
  AvailableFilterOptions,
  Product,
  ProductFiltersState,
} from "@/types/api";
import { cn, formatCurrency } from "@/utils/format";

interface ProductListingViewProps {
  title: string;
  subtitle?: string;
  heroImage?: string;
  lockedGender?: string;
  lockedCategory?: string;
  initialQuery?: string;
}

export function ProductListingView({
  title,
  subtitle,
  heroImage,
  lockedGender,
  lockedCategory,
  initialQuery,
}: ProductListingViewProps) {
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<ProductFiltersState>({
    gender: lockedGender || searchParams.get("gender") || undefined,
    category: lockedCategory || searchParams.get("category") || undefined,
    collection: searchParams.get("collection") || undefined,
    activity: searchParams.get("activity") || undefined,
    colour: searchParams.get("colour") || undefined,
    size: searchParams.get("size") || undefined,
    fit: searchParams.get("fit") || undefined,
    sort: (searchParams.get("sort") as ProductFiltersState["sort"]) || "featured",
    q: initialQuery ?? searchParams.get("q") ?? undefined,
    inStock: searchParams.get("inStock") === "true" ? true : undefined,
    maxPrice: searchParams.get("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : undefined,
    page: 1,
    limit: 12,
  });

  const [options, setOptions] = useState<AvailableFilterOptions | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      gender: lockedGender || searchParams.get("gender") || undefined,
      category: lockedCategory || searchParams.get("category") || undefined,
      collection: searchParams.get("collection") || undefined,
      activity: searchParams.get("activity") || undefined,
      colour: searchParams.get("colour") || undefined,
      sort: (searchParams.get("sort") as ProductFiltersState["sort"]) || prev.sort || "featured",
      q: initialQuery ?? searchParams.get("q") ?? undefined,
      page: 1,
    }));
  }, [searchParams, lockedGender, lockedCategory, initialQuery]);

  useEffect(() => {
    productsService
      .getFilters(lockedGender, lockedCategory)
      .then((res) => setOptions(res.data))
      .catch(() => {});
  }, [lockedGender, lockedCategory]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productsService.list(filters);
      setProducts(res.data || []);
      setTotal(res.meta?.total ?? res.data?.length ?? 0);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const updateFilter = <K extends keyof ProductFiltersState>(
    key: K,
    value: ProductFiltersState[K],
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? undefined : value,
      page: 1,
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      gender: lockedGender,
      category: lockedCategory,
      sort: "featured",
      page: 1,
      limit: 12,
    });
  };

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (!lockedGender && filters.gender)
    activeChips.push({
      label: `Gender: ${filters.gender}`,
      onClear: () => updateFilter("gender", undefined),
    });
  if (!lockedCategory && filters.category)
    activeChips.push({
      label: `Category: ${filters.category}`,
      onClear: () => updateFilter("category", undefined),
    });
  if (filters.collection)
    activeChips.push({
      label: `Collection: ${filters.collection}`,
      onClear: () => updateFilter("collection", undefined),
    });
  if (filters.activity)
    activeChips.push({
      label: `Activity: ${filters.activity}`,
      onClear: () => updateFilter("activity", undefined),
    });
  if (filters.colour)
    activeChips.push({
      label: `Colour: ${filters.colour}`,
      onClear: () => updateFilter("colour", undefined),
    });
  if (filters.size)
    activeChips.push({
      label: `Size: ${filters.size}`,
      onClear: () => updateFilter("size", undefined),
    });
  if (filters.fit)
    activeChips.push({
      label: `Fit: ${filters.fit}`,
      onClear: () => updateFilter("fit", undefined),
    });
  if (filters.maxPrice)
    activeChips.push({
      label: `Under ${formatCurrency(filters.maxPrice)}`,
      onClear: () => updateFilter("maxPrice", undefined),
    });
  if (filters.inStock)
    activeChips.push({
      label: "In Stock Only",
      onClear: () => updateFilter("inStock", undefined),
    });

  const renderFilterSidebar = () => (
    <div className="space-y-7 text-xs">
      {/* Gender */}
      {!lockedGender && options && (
        <FilterGroup title="Gender">
          <div className="space-y-2">
            {options.genders.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => updateFilter("gender", g.value)}
                className={cn(
                  "flex items-center justify-between w-full py-1 text-left transition-colors cursor-pointer",
                  filters.gender === g.value
                    ? "font-semibold text-[#111111]"
                    : "text-[#6b6862] hover:text-[#111111]",
                )}
              >
                <span>{g.label}</span>
                <span className="text-[10.5px] text-[#99958e]">{g.count}</span>
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Category */}
      {!lockedCategory && options && (
        <FilterGroup title="Category">
          <div className="space-y-2">
            {options.categories.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => updateFilter("category", c.value)}
                className={cn(
                  "flex items-center justify-between w-full py-1 text-left transition-colors cursor-pointer",
                  filters.category === c.value
                    ? "font-semibold text-[#111111]"
                    : "text-[#6b6862] hover:text-[#111111]",
                )}
              >
                <span>{c.label}</span>
                <span className="text-[10.5px] text-[#99958e]">{c.count}</span>
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Size */}
      {options && (
        <FilterGroup title="Size">
          <div className="grid grid-cols-4 gap-1.5">
            {options.sizes.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => updateFilter("size", s.value)}
                className={cn(
                  "h-9 text-[11px] font-medium border transition-colors cursor-pointer",
                  filters.size === s.value
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#111111] border-[#e5e2dc] hover:border-[#111111]",
                )}
              >
                {s.value === "ONE SIZE" ? "OS" : s.value}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Colour */}
      {options && (
        <FilterGroup title="Colour">
          <div className="space-y-2">
            {options.colours.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => updateFilter("colour", c.slug)}
                className={cn(
                  "flex items-center gap-2.5 w-full py-1 text-left cursor-pointer",
                  filters.colour === c.slug
                    ? "font-semibold text-[#111111]"
                    : "text-[#6b6862] hover:text-[#111111]",
                )}
              >
                <span
                  className={cn(
                    "w-4 h-4 rounded-full border",
                    filters.colour === c.slug
                      ? "border-[#111111] ring-1 ring-offset-1 ring-[#111111]"
                      : "border-black/15",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
                <span className="flex-1">{c.name}</span>
                <span className="text-[10.5px] text-[#99958e]">{c.count}</span>
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Fit */}
      {options && (
        <FilterGroup title="Fit">
          <div className="flex flex-wrap gap-1.5">
            {options.fits.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => updateFilter("fit", f.value)}
                className={cn(
                  "px-3 py-1.5 text-[11px] border transition-colors cursor-pointer",
                  filters.fit === f.value
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#4a4844] border-[#e5e2dc] hover:border-[#111111]",
                )}
              >
                {f.value}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {/* Price */}
      {options && (
        <FilterGroup title="Max Price">
          <div className="space-y-2.5">
            <input
              type="range"
              min={options.priceRange.min}
              max={options.priceRange.max}
              step={100}
              value={filters.maxPrice || options.priceRange.max}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  maxPrice: Number(e.target.value),
                  page: 1,
                }))
              }
              className="w-full accent-[#111111] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#6b6862]">
              <span>{formatCurrency(options.priceRange.min)}</span>
              <span className="font-medium text-[#111111]">
                Up to {formatCurrency(filters.maxPrice || options.priceRange.max)}
              </span>
            </div>
          </div>
        </FilterGroup>
      )}

      {/* Availability */}
      <FilterGroup title="Availability">
        <label className="flex items-center gap-2.5 cursor-pointer select-none text-[#4a4844]">
          <input
            type="checkbox"
            checked={Boolean(filters.inStock)}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                inStock: e.target.checked ? true : undefined,
                page: 1,
              }))
            }
            className="w-3.5 h-3.5 accent-[#111111]"
          />
          <span>In stock & ready to ship</span>
        </label>
      </FilterGroup>
    </div>
  );

  return (
    <div>
      {/* Collection / Listing Header */}
      {heroImage ? (
        <section className="relative h-[300px] sm:h-[360px] lg:h-[400px] w-full overflow-hidden bg-[#1a1a18]">
          <img
            src={heroImage}
            alt={title}
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          <div className="wf-container relative z-10 h-full flex flex-col justify-end pb-10 sm:pb-12 text-white">
            <p className="wf-kicker text-white/75 mb-2">WE FIVE Archive</p>
            <Headline as="h1" text={title} className="text-3xl sm:text-5xl font-medium tracking-tight" />
            {subtitle && (
              <p className="text-xs sm:text-sm text-white/80 max-w-xl mt-2.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </section>
      ) : (
        <section className="border-b border-[#e5e2dc] bg-[#f7f6f3]">
          <div className="wf-container py-10 sm:py-14">
            <p className="wf-kicker text-[#6b6862] mb-2">WE FIVE Collection</p>
            <Headline
              as="h1"
              text={title}
              className="text-3xl sm:text-4xl font-medium tracking-tight text-[#111111]"
            />
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#6b6862] max-w-xl mt-2 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Toolbar */}
      <div className="sticky top-[100px] lg:top-[106px] z-30 bg-white/95 backdrop-blur border-b border-[#e5e2dc]">
        <div className="wf-container h-13 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters {activeChips.length > 0 && `(${activeChips.length})`}
            </button>
            <span className="text-xs text-[#6b6862]">
              {loading ? "Loading..." : `${total} ${total === 1 ? "Product" : "Products"}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="wf-sort" className="hidden sm:inline text-[11px] uppercase tracking-[0.14em] text-[#6b6862]">
              Sort:
            </label>
            <select
              id="wf-sort"
              value={filters.sort || "featured"}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sort: e.target.value as ProductFiltersState["sort"],
                  page: 1,
                }))
              }
              className="bg-transparent text-xs font-medium text-[#111111] outline-none cursor-pointer pr-1"
            >
              <option value="featured">Featured</option>
              <option value="newest">New Arrivals</option>
              <option value="best_selling">Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="wf-container py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2.5 pr-4 border-r border-[#f0ede8]">
          <FilterStagger>{renderFilterSidebar()}</FilterStagger>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 xl:col-span-9">
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onClear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#f7f6f3] border border-[#e5e2dc] text-[11px] text-[#111111] hover:border-[#111111] cursor-pointer capitalize"
                >
                  {chip.label}
                  <X className="w-3 h-3 text-[#6b6862]" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] uppercase tracking-[0.14em] text-[#6b6862] hover:text-[#111111] underline underline-offset-4 ml-1 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {error ? (
            <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-10 text-center">
              <p className="text-sm font-medium text-[#111111]">{error}</p>
              <Button className="mt-4" onClick={() => void fetchProducts()}>
                Retry
              </Button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-[#e5e2dc] bg-[#f7f6f3] py-20 px-6 text-center">
              <p className="text-lg font-medium text-[#111111]">
                No pieces match your current filters
              </p>
              <p className="text-xs text-[#6b6862] mt-2">
                Adjust your selection or clear filters to explore the full WE FIVE archive.
              </p>
              <Button variant="outline" className="mt-6" onClick={clearAllFilters}>
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <AutoGrid className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6">
                {products.map((product) => (
                  <TiltCard key={product.id}>
                    <ProductCard
                      product={product}
                      onQuickView={setQuickViewProduct}
                    />
                  </TiltCard>
                ))}
              </AutoGrid>

              {totalPages > 1 && (
                <div className="mt-14 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={(filters.page || 1) <= 1}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        page: Math.max(1, (prev.page || 1) - 1),
                      }))
                    }
                  >
                    Previous
                  </Button>
                  <span className="px-4 text-xs text-[#6b6862]">
                    Page {filters.page || 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={(filters.page || 1) >= totalPages}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        page: Math.min(totalPages, (prev.page || 1) + 1),
                      }))
                    }
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-[92] lg:hidden" data-lenis-prevent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/45"
              onClick={() => setMobileFilterOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25 }}
              className="absolute left-0 top-0 bottom-0 w-[86vw] max-w-sm bg-white shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 h-14 border-b border-[#e5e2dc]">
                <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                  Filter Products
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6" data-lenis-prevent>
                {renderFilterSidebar()}
              </div>
              <div className="p-4 border-t border-[#e5e2dc] grid grid-cols-2 gap-2.5">
                <Button variant="outline" onClick={clearAllFilters}>
                  Clear
                </Button>
                <Button onClick={() => setMobileFilterOpen(false)}>
                  Apply ({total})
                </Button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-[#eeece7] pb-5" data-fx-filter="">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#111111] mb-3 cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 transition-transform text-[#6b6862]",
            open && "rotate-180",
          )}
        />
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}
