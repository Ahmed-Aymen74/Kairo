"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type {
  CategoryRecord,
  DropRecord,
  LookbookSlide,
  ProductWithDetails,
} from "@/lib/types";
import { useApp } from "@/components/providers/AppProvider";
import { ProductCard } from "@/components/ui/ProductCard";

interface HomeClientProps {
  categories: CategoryRecord[];
  bestsellers: ProductWithDetails[];
  activeDrop: DropRecord | null;
  lookbookSlides: LookbookSlide[];
  socialGallery: string[];
}

function Countdown({ releaseAt }: { releaseAt: string }) {
  const { dict } = useApp();
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, new Date(releaseAt).getTime() - Date.now());
      setLeft({
        d: Math.floor(diff / 86_400_000),
        h: Math.floor((diff % 86_400_000) / 3_600_000),
        m: Math.floor((diff % 3_600_000) / 60_000),
        s: Math.floor((diff % 60_000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [releaseAt]);

  const blocks = [
    { val: left.d, label: dict.home.days },
    { val: left.h, label: dict.home.hours },
    { val: left.m, label: dict.home.mins },
    { val: left.s, label: dict.home.secs },
  ];

  return (
    <div className="flex items-center gap-3 sm:gap-5">
      {blocks.map((b) => (
        <div
          key={b.label}
          className="flex flex-col items-center min-w-[56px] sm:min-w-[72px] border border-stone-700 bg-offblack/80 px-3 py-2.5"
        >
          <span className="font-editorial text-2xl sm:text-4xl text-ivory tabular-nums leading-none">
            {String(b.val).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function HomeClient({
  categories,
  bestsellers,
  activeDrop,
  lookbookSlides,
  socialGallery,
}: HomeClientProps) {
  const { locale, dict, toast } = useApp();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
        toast(dict.home.newsletterSuccess);
      } else {
        const d = await res.json();
        toast(d.error ?? dict.common.error, "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overflow-x-hidden">
      {/* 1. Cinematic Full-Bleed Hero */}
      <section className="relative min-h-[84vh] lg:min-h-[90vh] w-full flex items-end bg-offblack text-ivory overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1800&q=85"
          alt="KAIRO Drop 04 editorial campaign"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-offblack via-offblack/35 to-offblack/20" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pb-14 lg:pb-20 pt-28">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-[11px] font-bold uppercase tracking-[0.28em] text-accent mb-4"
          >
            {dict.home.heroKicker}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-editorial text-[clamp(3.2rem,10vw,8.8rem)] whitespace-pre-line max-w-5xl"
          >
            {dict.home.heroTitle}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <p className="text-sm sm:text-base text-stone-200 max-w-md leading-relaxed">
              {dict.home.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/shop?drop=DROP+04"
                className="inline-flex items-center gap-2 bg-accent text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition"
              >
                {dict.home.heroCta}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/lookbook"
                className="inline-flex items-center gap-2 border border-ivory/70 text-ivory px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-ivory hover:text-offblack transition"
              >
                {dict.home.heroSecondary}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Drop Countdown Bar */}
      {activeDrop && (
        <section className="bg-offblack text-ivory border-y border-stone-800">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent mb-1">
                {dict.home.dropLabel}
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl">
                {locale === "ar" ? activeDrop.titleAr : activeDrop.titleEn}
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                {locale === "ar" ? activeDrop.subtitleAr : activeDrop.subtitleEn}
              </p>
            </div>
            <Countdown releaseAt={activeDrop.releaseAt} />
          </div>
        </section>
      )}

      {/* 3. Featured Categories — Asymmetric Editorial Grid */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-editorial text-4xl sm:text-6xl">
              {dict.home.categoriesTitle}
            </h2>
            <p className="text-sm text-stone-500 mt-2">
              {dict.home.categoriesSub}
            </p>
          </div>
          <Link
            href="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] hover:text-accent transition"
          >
            {dict.home.viewAll}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-6">
          {categories.slice(0, 5).map((cat, idx) => {
            const span =
              idx === 0
                ? "lg:col-span-6 lg:row-span-2 aspect-[4/5] lg:aspect-auto lg:min-h-[560px]"
                : "lg:col-span-3 aspect-[4/5]";
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className={`group relative overflow-hidden bg-stone-900 ${span}`}
              >
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt={cat.nameEn}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-offblack/85 via-offblack/10 to-transparent" />
                <div className="absolute bottom-5 start-5 end-5 flex items-end justify-between text-ivory">
                  <span className="font-editorial text-2xl sm:text-3xl">
                    {locale === "ar" ? cat.nameAr : cat.nameEn}
                  </span>
                  <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 text-accent" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Best Sellers */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
        <div className="flex items-end justify-between gap-4 mb-10 border-b border-[var(--border)] pb-5">
          <h2 className="font-editorial text-4xl sm:text-6xl">
            {dict.home.bestsellersTitle}
          </h2>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] hover:text-accent transition"
          >
            {dict.home.viewAll}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {bestsellers.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Horizontal-Scroll Lookbook with Shoppable Hotspots */}
      <section className="py-20 lg:py-28 bg-offblack text-ivory mt-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-editorial text-4xl sm:text-6xl">
              {dict.home.lookbookTitle}
            </h2>
            <p className="text-sm text-stone-400 mt-2">
              {dict.home.lookbookSub}
            </p>
          </div>
          <Link
            href="/lookbook"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent hover:underline"
          >
            {dict.home.heroSecondary}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 lg:px-10 pb-6 hide-scrollbar">
          {lookbookSlides.map((slide) => (
            <div
              key={slide.id}
              className="relative snap-start shrink-0 w-[84vw] sm:w-[60vw] lg:w-[44vw] aspect-[3/4] overflow-hidden bg-stone-900"
            >
              <img
                src={slide.imageUrl}
                alt={slide.titleEn}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-offblack/85 via-transparent to-transparent pointer-events-none" />

              {/* Shoppable hotspots */}
              {slide.hotspots.map((spot, idx) => {
                const key = `${slide.id}-${idx}`;
                const open = activeHotspot === key;
                return (
                  <div
                    key={key}
                    className="absolute"
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  >
                    <button
                      type="button"
                      aria-label={spot.labelEn}
                      onClick={() => setActiveHotspot(open ? null : key)}
                      className="relative flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-white shadow-lg ring-4 ring-accent/30 hover:scale-110 transition"
                    >
                      <span className="h-2 w-2 rounded-full bg-white" />
                    </button>
                    {open && (
                      <Link
                        href={`/product/${spot.productSlug}`}
                        className="absolute top-5 start-1/2 -translate-x-1/2 z-20 whitespace-nowrap bg-ivory text-offblack px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-xl flex items-center gap-2 hover:bg-accent hover:text-white transition"
                      >
                        {locale === "ar" ? spot.labelAr : spot.labelEn}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                );
              })}

              <div className="absolute bottom-6 start-6 end-6">
                <h3 className="font-editorial text-2xl sm:text-3xl">
                  {locale === "ar" ? slide.titleAr : slide.titleEn}
                </h3>
                <p className="text-xs text-stone-300 mt-1">
                  {locale === "ar" ? slide.subtitleAr : slide.subtitleEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Brand Story */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 aspect-[4/5] bg-stone-200 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85"
              alt="KAIRO Cairo studio editorial"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-accent">
              {dict.home.storyKicker}
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl whitespace-pre-line">
              {dict.home.storyTitle}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600 dark:text-stone-300 max-w-lg">
              {dict.home.storyBody}
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 border border-[var(--fg)] px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-[var(--fg)] hover:text-[var(--bg)] transition"
            >
              {dict.home.storyCta}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Social Gallery */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pb-20">
        <h2 className="font-editorial text-3xl sm:text-5xl mb-8 text-center">
          {dict.home.socialTitle}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {socialGallery.map((url, idx) => (
            <div key={idx} className="aspect-square overflow-hidden bg-stone-200 group">
              <img
                src={url}
                alt={`KAIRO street look ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 8. Newsletter Signup */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16">
        <div className="bg-[var(--surface)] border border-[var(--border)] px-6 sm:px-12 py-14 lg:py-20 text-center">
          <h2 className="font-editorial text-4xl sm:text-6xl mb-4">
            {dict.home.newsletterTitle}
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto mb-8">
            {dict.home.newsletterSub}
          </p>
          {subscribed ? (
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">
              {dict.home.newsletterSuccess}
            </p>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mx-auto max-w-md flex flex-col sm:flex-row gap-3"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={dict.home.newsletterPlaceholder}
                className="flex-1 bg-[var(--bg)] border border-[var(--border)] px-4 py-3.5 text-sm outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-accent text-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition"
              >
                {dict.home.newsletterBtn}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
