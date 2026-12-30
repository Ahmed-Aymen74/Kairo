"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { useApp } from "@/components/providers/AppProvider";
import type { BannerRecord, ProductWithDetails } from "@/lib/types";
import { formatEGP } from "@/lib/format";

export function Header() {
  const {
    locale,
    toggleLocale,
    dict,
    darkMode,
    toggleDarkMode,
    user,
    cartCount,
    setCartOpen,
  } = useApp();

  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductWithDetails[]>([]);
  const [searching, setSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((d) => setBanners(d.banners ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=5`
        );
        const data = await res.json();
        setResults(data.items ?? []);
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const marqueeItems =
    banners.length > 0
      ? banners
      : [
          {
            id: "default-1",
            textEn: "FREE SHIPPING ACROSS EGYPT OVER EGP 3,500",
            textAr: "شحن مجاني لجميع محافظات مصر للطلبات فوق ٣٥٠٠ ج.م",
            href: "/shop",
          },
          {
            id: "default-2",
            textEn: "DROP 04: CONCRETE WINTER IS NOW LIVE",
            textAr: "الإصدار ٠٤ متوفر الآن بكميات محدودة",
            href: "/shop",
          },
        ];

  return (
    <>
      {/* Marquee announcement bar */}
      <div className="bg-offblack text-ivory dark:bg-accent dark:text-white overflow-hidden border-b border-stone-800 dark:border-accent">
        <div
          className={`flex w-max whitespace-nowrap py-2 text-[11px] font-medium uppercase tracking-[0.2em] ${
            locale === "ar" ? "animate-marquee-rtl" : "animate-marquee"
          }`}
        >
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
            <Link
              key={`${item.id}-${idx}`}
              href={item.href || "/shop"}
              className="mx-8 hover:text-accent dark:hover:text-offblack transition"
            >
              {locale === "ar" ? item.textAr : item.textEn}
              <span className="mx-8 opacity-40">◆</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Main sticky header */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Left nav (desktop) / Menu button (mobile) */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              aria-label={dict.nav.menu}
              onClick={() => setMenuOpen(true)}
              className="lg:hidden p-1.5 hover:text-accent transition"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-7 text-[11px] font-semibold uppercase tracking-[0.18em]"
            >
              <Link href="/shop" className="hover:text-accent transition">
                {dict.nav.shop}
              </Link>
              <Link
                href="/shop?drop=DROP+04"
                className="text-accent hover:opacity-80 transition"
              >
                {dict.nav.drops}
              </Link>
              <Link href="/lookbook" className="hover:text-accent transition">
                {dict.nav.lookbook}
              </Link>
              <Link href="/about" className="hover:text-accent transition">
                {dict.nav.about}
              </Link>
              <Link href="/track" className="hover:text-accent transition">
                {dict.nav.track}
              </Link>
            </nav>
          </div>

          {/* Center Brand Logo */}
          <Link
            href="/"
            className="font-editorial text-2xl sm:text-3xl tracking-[0.06em] hover:text-accent transition"
          >
            {locale === "ar" ? BRAND.nameAr : BRAND.name}
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={toggleLocale}
              className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider border border-[var(--border)] hover:border-accent hover:text-accent transition"
              aria-label="Switch language"
            >
              {locale === "en" ? "عربي" : "EN"}
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? dict.nav.lightMode : dict.nav.darkMode}
              className="hidden sm:flex p-1.5 hover:text-accent transition"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={dict.nav.searchPlaceholder}
              className="p-1.5 hover:text-accent transition"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href="/wishlist"
              aria-label={dict.nav.wishlist}
              className="hidden sm:flex p-1.5 hover:text-accent transition"
            >
              <Heart className="h-4 w-4" />
            </Link>

            {user && (user.role === "admin" || user.role === "staff") && (
              <Link
                href="/admin"
                aria-label={dict.nav.admin}
                className="hidden md:flex items-center gap-1 px-2.5 py-1 bg-accent text-white text-[10px] font-bold uppercase tracking-wider"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {dict.nav.admin}
              </Link>
            )}

            <Link
              href="/account"
              aria-label={dict.nav.account}
              className="p-1.5 hover:text-accent transition"
            >
              <User className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={dict.nav.cart}
              className="relative flex items-center gap-1.5 p-1.5 hover:text-accent transition"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-[11px] font-bold tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Instant Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[90] bg-offblack/70 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
          <div className="w-full max-w-2xl bg-[var(--bg)] border border-[var(--border)] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
              <Search className="h-5 w-5 text-stone-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.nav.searchPlaceholder}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400"
              />
              <button
                type="button"
                aria-label={dict.nav.close}
                onClick={() => setSearchOpen(false)}
                className="p-1 hover:text-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {searching && (
                <p className="py-6 text-center text-xs uppercase tracking-widest text-stone-500">
                  {dict.common.loading}
                </p>
              )}
              {!searching && query.trim() && results.length === 0 && (
                <p className="py-8 text-center text-sm text-stone-500">
                  {dict.shop.emptyTitle}
                </p>
              )}
              {!searching && results.length > 0 && (
                <div className="divide-y divide-[var(--border)]">
                  {results.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 py-3 hover:bg-[var(--surface)] px-2 transition"
                    >
                      <img
                        src={p.images[0]?.url}
                        alt={p.nameEn}
                        className="h-16 w-12 object-cover bg-stone-200"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {locale === "ar" ? p.nameAr : p.nameEn}
                        </p>
                        <p className="text-xs text-stone-500 uppercase tracking-wider">
                          {p.dropTag ?? p.category?.nameEn}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatEGP(p.basePrice, locale)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              {!query.trim() && (
                <div className="py-4 px-2">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500 mb-3">
                    {locale === "ar" ? "بحث شائع" : "Popular Searches"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["Hoodie", "Cargo", "Jacket", "Tee", "DROP 04"].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setQuery(tag)}
                        className="border border-[var(--border)] px-3 py-1.5 text-xs uppercase tracking-wider hover:border-accent hover:text-accent transition"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden bg-offblack/70 backdrop-blur-sm flex">
          <div className="w-[82vw] max-w-sm bg-[var(--bg)] h-full flex flex-col border-e border-[var(--border)] p-6">
            <div className="flex items-center justify-between mb-10">
              <span className="font-editorial text-2xl">
                {locale === "ar" ? BRAND.nameAr : BRAND.name}
              </span>
              <button
                type="button"
                aria-label={dict.nav.close}
                onClick={() => setMenuOpen(false)}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex flex-col gap-5 font-editorial text-3xl">
              <Link href="/shop" onClick={() => setMenuOpen(false)}>
                {dict.nav.shop}
              </Link>
              <Link
                href="/shop?drop=DROP+04"
                className="text-accent"
                onClick={() => setMenuOpen(false)}
              >
                {dict.nav.drops}
              </Link>
              <Link href="/lookbook" onClick={() => setMenuOpen(false)}>
                {dict.nav.lookbook}
              </Link>
              <Link href="/about" onClick={() => setMenuOpen(false)}>
                {dict.nav.about}
              </Link>
              <Link href="/track" onClick={() => setMenuOpen(false)}>
                {dict.nav.track}
              </Link>
              <Link href="/account" onClick={() => setMenuOpen(false)}>
                {dict.nav.account}
              </Link>
              <Link href="/wishlist" onClick={() => setMenuOpen(false)}>
                {dict.nav.wishlist}
              </Link>
              {user && (user.role === "admin" || user.role === "staff") && (
                <Link
                  href="/admin"
                  className="text-accent"
                  onClick={() => setMenuOpen(false)}
                >
                  {dict.nav.admin}
                </Link>
              )}
            </nav>
            <div className="mt-auto pt-6 border-t border-[var(--border)] flex items-center justify-between">
              <button
                type="button"
                onClick={toggleDarkMode}
                className="flex items-center gap-2 text-xs uppercase tracking-wider"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {darkMode ? dict.nav.lightMode : dict.nav.darkMode}
              </button>
              <button
                type="button"
                onClick={toggleLocale}
                className="text-xs font-bold uppercase tracking-wider border border-[var(--border)] px-3 py-1.5"
              >
                {locale === "en" ? "عربي" : "EN"}
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuOpen(false)} />
        </div>
      )}
    </>
  );
}
