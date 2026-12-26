"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Heart,
  Menu,
  Ruler,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { WeFiveLogo } from "@/components/common/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { productsService } from "@/services/products.service";
import { storefrontService } from "@/services/storefront.service";
import type { MegaMenuItem, Product } from "@/types/api";
import { formatCurrency } from "@/utils/format";

export function Header() {
  const router = useRouter();
  const { cart, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { isAuthenticated, user } = useAuth();

  const [menuItems, setMenuItems] = useState<MegaMenuItem[]>([]);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    storefrontService
      .getNavigation()
      .then((res) => {
        if (Array.isArray(res.data)) setMenuItems(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 80);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setSearchLoading(true);
      productsService
        .searchSuggestions(trimmed)
        .then((res) => setSearchResults(res.data.products || []))
        .catch(() => setSearchResults([]))
        .finally(() => setSearchLoading(false));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const handleMegaEnter = (key: string) => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    setActiveMega(key);
  };

  const handleMegaLeave = () => {
    closeTimeout.current = setTimeout(() => setActiveMega(null), 140);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const currentMega = menuItems.find((item) => item.key === activeMega);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-[#e5e2dc] shadow-[0_1px_12px_rgba(0,0,0,0.03)]"
          : "bg-white border-b border-[#e5e2dc]"
      }`}
      onMouseLeave={handleMegaLeave}
    >
      <AnnouncementBar />

      <div
        className={`wf-container flex items-center justify-between gap-4 transition-[height] duration-200 ${
          scrolled ? "h-12 lg:h-14" : "h-16 lg:h-[70px]"
        }`}
      >
        {/* Left: Mobile toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-1.5 -ml-1.5 text-[#111111] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center" aria-label="WE FIVE Sportswear Home">
            <WeFiveLogo />
          </Link>
        </div>

        {/* Center: Primary Navigation + Mega Menu triggers */}
        <nav className="hidden lg:flex items-center gap-7 h-full" aria-label="Primary navigation">
          {(menuItems.length > 0
            ? menuItems
            : [
                { key: "women", label: "Women", href: "/collections/women", columns: [], featured: [] },
                { key: "men", label: "Men", href: "/collections/men", columns: [], featured: [] },
                { key: "accessories", label: "Accessories", href: "/category/bags", columns: [], featured: [] },
              ]
          ).map((item) => (
            <div
              key={item.key}
              className="h-full flex items-center"
              onMouseEnter={() => handleMegaEnter(item.key)}
            >
              <Link
                href={item.href}
                onClick={() => setActiveMega(null)}
                className={`relative h-full flex items-center text-[11.5px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  activeMega === item.key
                    ? "text-[#111111]"
                    : "text-[#4a4844] hover:text-[#111111]"
                }`}
              >
                {item.label}
                {activeMega === item.key && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#ccff00]"
                  />
                )}
              </Link>
            </div>
          ))}
          <Link
            href="/shop"
            className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#4a4844] hover:text-[#111111] transition-colors"
          >
            Shop All
          </Link>
          <Link
            href="/ai-size-assistant"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#111111] hover:opacity-70 transition-opacity"
          >
            <Ruler className="w-3.5 h-3.5" />
            AI Fit
          </Link>
          <Link
            href="/about"
            className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#4a4844] hover:text-[#111111] transition-colors"
          >
            Brand
          </Link>
        </nav>

        {/* Right: Utility Icons */}
        <div className="flex items-center gap-1 sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveMega(null);
              setSearchOpen((prev) => !prev);
            }}
            aria-label="Search products"
            className="p-2 text-[#111111] hover:bg-[#f7f6f3] rounded-full transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.6]" />
          </button>
          <Link
            href={isAuthenticated ? "/account" : "/login"}
            aria-label={isAuthenticated ? `Account: ${user?.firstName}` : "Sign in"}
            className="p-2 text-[#111111] hover:bg-[#f7f6f3] rounded-full transition-colors relative"
          >
            <User className="w-[18px] h-[18px] stroke-[1.6]" />
            {isAuthenticated && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#4a5a4e]" />
            )}
          </Link>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="p-2 text-[#111111] hover:bg-[#f7f6f3] rounded-full transition-colors relative"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 bg-[#111111] text-white text-[9px] font-semibold rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open shopping bag"
            data-bag-target=""
            className="p-2 text-[#111111] hover:bg-[#f7f6f3] rounded-full transition-colors relative cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" />
            {cart.itemCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 bg-[#111111] text-white text-[9px] font-semibold rounded-full flex items-center justify-center">
                {cart.itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Full-width LSKD-inspired Mega Menu */}
      <AnimatePresence>
        {currentMega && currentMega.columns.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onMouseEnter={() => handleMegaEnter(currentMega.key)}
            onMouseLeave={handleMegaLeave}
            className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#e5e2dc] shadow-[0_24px_48px_rgba(0,0,0,0.08)] fx-panel"
          >
            <div className="wf-container py-10 grid grid-cols-12 gap-8">
              <div className="col-span-7 grid grid-cols-3 gap-8">
                {currentMega.columns.map((col) => (
                  <div key={col.title}>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#6b6862] mb-4">
                      {col.title}
                    </p>
                    <ul className="space-y-2.5">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            onClick={() => setActiveMega(null)}
                            className="group inline-flex items-center gap-2 text-[13.5px] text-[#111111] hover:opacity-65 transition-opacity"
                          >
                            <span>{link.label}</span>
                            {link.badge && (
                              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] px-1.5 py-0.5 bg-[#f7f6f3] border border-[#e5e2dc] text-[#4a4844]">
                                {link.badge}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="col-span-5 grid grid-cols-2 gap-4">
                {currentMega.featured.slice(0, 2).map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    onClick={() => setActiveMega(null)}
                    className="group block overflow-hidden bg-[#f7f6f3]"
                  >
                    <div className="aspect-[4/5] overflow-hidden relative">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="text-[12px] font-semibold text-[#111111] flex items-center justify-between">
                        {card.title}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </p>
                      <p className="text-[11px] text-[#6b6862] mt-0.5">{card.subtitle}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instant Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 top-full bg-white border-b border-[#e5e2dc] shadow-2xl z-40"
            data-lenis-prevent
          >
            <div className="wf-container py-6">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#111111] pb-3">
                <Search className="w-4.5 h-4.5 text-[#6b6862]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search leggings, half-zip, espresso, windbreaker..."
                  className="flex-1 bg-transparent text-sm sm:text-base outline-none placeholder:text-[#99958e]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-xs uppercase tracking-[0.12em] text-[#6b6862] hover:text-[#111111] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1 text-[#6b6862] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </form>

              <div className="mt-5">
                {searchQuery.trim() === "" ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[#6b6862] uppercase tracking-[0.14em] text-[10px] mr-2">
                      Popular:
                    </span>
                    {["Leggings", "Espresso", "Pullover", "Windbreaker", "Duffle", "Shorts"].map(
                      (term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setSearchQuery(term)}
                          className="px-3 py-1.5 bg-[#f7f6f3] border border-[#e5e2dc] hover:border-[#111111] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ),
                    )}
                  </div>
                ) : searchLoading ? (
                  <p className="text-xs text-[#6b6862] py-4">Searching catalog...</p>
                ) : searchResults.length === 0 ? (
                  <p className="text-xs text-[#6b6862] py-4">
                    No matches found for &ldquo;{searchQuery}&rdquo;. Try another keyword.
                  </p>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6b6862]">
                        Matching Products ({searchResults.length})
                      </p>
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111] hover:underline cursor-pointer"
                      >
                        View all results
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                      {searchResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="group block"
                        >
                          <div className="aspect-[3/4] bg-[#f7f6f3] overflow-hidden">
                            <img
                              src={product.colours[0]?.image}
                              alt={product.name}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <p className="mt-2 text-xs font-medium text-[#111111] line-clamp-1">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-[#6b6862]">
                            {formatCurrency(product.price)}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden" data-lenis-prevent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/45"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 top-0 bottom-0 w-[86vw] max-w-sm bg-white shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-[#e5e2dc]">
                <WeFiveLogo compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 text-[#111111]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6" data-lenis-prevent>
                <div className="space-y-1">
                  {[
                    { label: "Women's Collection", href: "/collections/women" },
                    { label: "Men's Collection", href: "/collections/men" },
                    { label: "Accessories", href: "/category/bags" },
                    { label: "Shop All Products", href: "/shop" },
                    { label: "AI Size Assistant", href: "/ai-size-assistant" },
                    { label: "Fabric Guide", href: "/fabric-guide" },
                    { label: "Size Guide", href: "/size-guide" },
                    { label: "Membership & Rewards", href: "/membership" },
                    { label: "Coming Soon & Waitlist", href: "/coming-soon" },
                    { label: "About WE FIVE", href: "/about" },
                    { label: "Help Centre", href: "/help" },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between py-3 border-b border-[#f0ede8] text-[13px] font-medium tracking-[0.04em] text-[#111111]"
                    >
                      {link.label}
                      <ChevronRight className="w-4 h-4 text-[#99958e]" />
                    </Link>
                  ))}
                </div>
                <div className="pt-2 space-y-2.5">
                  <Link
                    href={isAuthenticated ? "/account" : "/login"}
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-3 text-center bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-[0.16em]"
                  >
                    {isAuthenticated ? "My Account" : "Sign In / Register"}
                  </Link>
                  <Link
                    href="/order-tracking"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-3 text-center border border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.16em]"
                  >
                    Track Order
                  </Link>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
