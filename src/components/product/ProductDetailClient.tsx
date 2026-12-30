"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
} from "lucide-react";
import type { ProductWithDetails, ReviewRecord } from "@/lib/types";
import { formatDate, formatEGP } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";
import { ProductCard } from "@/components/ui/ProductCard";

export function ProductDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: ProductWithDetails;
  initialReviews: ReviewRecord[];
  related: ProductWithDetails[];
}) {
  const { locale, dict, addToCart, wishlistIds, toggleWishlist, toast, user } =
    useApp();

  const colors = Array.from(
    new Map(product.variants.map((v) => [v.color, v.colorHex])).entries()
  );
  const [selectedColor, setSelectedColor] = useState(colors[0]?.[0] ?? "");
  const sizesForColor = product.variants.filter((v) => v.color === selectedColor);
  const [selectedVariantId, setSelectedVariantId] = useState(
    sizesForColor.find((v) => v.stock > 0)?.id ?? sizesForColor[0]?.id ?? ""
  );

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    sizesForColor[0] ??
    product.variants[0];

  const [mainImg, setMainImg] = useState(product.images[0]?.url ?? "");
  const [zoomed, setZoomed] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [heightCm, setHeightCm] = useState(178);
  const [weightKg, setWeightKg] = useState(74);

  const [alertEmail, setAlertEmail] = useState(user?.email ?? "");
  const [alertDone, setAlertDone] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewDone, setReviewDone] = useState(false);

  const [openAccordion, setOpenAccordion] = useState<string>("fabric");

  const isSaved = wishlistIds.includes(product.id);
  const isSoldOut = !activeVariant || activeVariant.stock <= 0;
  const title = locale === "ar" ? product.nameAr : product.nameEn;
  const description = locale === "ar" ? product.descriptionAr : product.descriptionEn;

  const recommendedSize =
    heightCm < 168 && weightKg < 65
      ? "S"
      : heightCm < 178 && weightKg < 76
        ? "M"
        : heightCm < 186 && weightKg < 88
          ? "L"
          : "XL";

  const handleColorPick = (c: string) => {
    setSelectedColor(c);
    const matching = product.variants.filter((v) => v.color === c);
    setSelectedVariantId(
      matching.find((v) => v.stock > 0)?.id ?? matching[0]?.id ?? ""
    );
  };

  const handleStockAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVariant || !alertEmail.trim()) return;
    const res = await fetch("/api/stock-alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: activeVariant.id, email: alertEmail }),
    });
    if (res.ok) {
      setAlertDone(true);
      toast(dict.product.backInStockDone);
    } else {
      toast(dict.common.error, "error");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setReviewDone(true);
      setReviewComment("");
      toast(dict.product.reviewPending);
    } else {
      toast(d.error ?? dict.common.error, "error");
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 lg:py-14 pb-28 lg:pb-16">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-widest text-stone-500">
        <Link href="/" className="hover:text-accent">
          {locale === "ar" ? "الرئيسية" : "Home"}
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-accent">
          {dict.nav.shop}
        </Link>
        <span>/</span>
        <span className="text-[var(--fg)]">{title}</span>
      </nav>

      {/* Main 12-col editorial grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className="aspect-[3/4] w-full bg-stone-100 dark:bg-stone-900 overflow-hidden cursor-zoom-in"
            onClick={() => setZoomed(true)}
          >
            <img
              src={mainImg}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setMainImg(img.url)}
                className={`aspect-[3/4] overflow-hidden border-2 transition ${
                  mainImg === img.url ? "border-accent" : "border-transparent"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.altText}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Buy box */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div>
            {product.dropTag && (
              <span className="inline-block bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                {product.dropTag}
              </span>
            )}
            <h1 className="font-editorial text-4xl sm:text-5xl">{title}</h1>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-2xl font-bold tabular-nums">
                {formatEGP(activeVariant?.price ?? product.basePrice, locale)}
              </p>
              {initialReviews.length > 0 && (
                <div className="flex items-center gap-1 text-xs">
                  <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                  <span className="font-semibold">
                    {product.avgRating.toFixed(1)}
                  </span>
                  <span className="text-stone-500">
                    ({initialReviews.length})
                  </span>
                </div>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            {description}
          </p>

          {user?.role === "admin" && (
            <div className="flex items-center justify-between border border-accent/60 bg-accent/5 px-4 py-2.5 text-xs">
              <span className="font-bold uppercase tracking-wider text-accent">
                Admin Only
              </span>
              <Link
                href="/admin"
                className="font-bold uppercase tracking-wider underline hover:text-accent"
              >
                Edit Price / Delete in Admin
              </Link>
            </div>
          )}

          {/* Color selector */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2.5">
              {dict.product.selectColor}:{" "}
              <span className="text-stone-500">{selectedColor}</span>
            </p>
            <div className="flex items-center gap-2.5">
              {colors.map(([name, hex]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleColorPick(name)}
                  aria-label={name}
                  className={`h-8 w-8 border-2 p-0.5 transition ${
                    selectedColor === name
                      ? "border-accent"
                      : "border-[var(--border)]"
                  }`}
                >
                  <span
                    className="block h-full w-full border border-stone-400/50"
                    style={{ backgroundColor: hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em]">
                {dict.product.selectSize}
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-accent hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" />
                {dict.product.sizeGuide}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {sizesForColor.map((v) => {
                const active = v.id === activeVariant?.id;
                const oos = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`py-3 text-xs font-bold uppercase border transition ${
                      active
                        ? "bg-offblack text-ivory border-offblack dark:bg-ivory dark:text-offblack"
                        : "border-[var(--border)] hover:border-accent"
                    } ${oos ? "line-through opacity-50" : ""}`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
            <p
              className={`mt-2.5 text-xs font-medium ${
                isSoldOut
                  ? "text-accent"
                  : activeVariant.stock <= 3
                    ? "text-accent"
                    : "text-stone-500"
              }`}
            >
              {isSoldOut
                ? dict.product.soldOut
                : activeVariant.stock <= 3
                  ? dict.product.lowStock.replace(
                      "{count}",
                      String(activeVariant.stock)
                    )
                  : dict.product.inStock}
            </p>
          </div>

          {/* Add to bag / Wishlist */}
          <div className="flex gap-3">
            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => activeVariant && addToCart(activeVariant.id, 1)}
              className="flex-1 bg-accent text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition disabled:bg-stone-500 disabled:cursor-not-allowed"
            >
              {isSoldOut ? dict.product.soldOut : dict.product.addToBag}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={dict.product.wishlistSave}
              className="w-14 border border-[var(--border)] flex items-center justify-center hover:border-accent transition"
            >
              <Heart
                className={`h-5 w-5 ${isSaved ? "fill-accent text-accent" : ""}`}
              />
            </button>
          </div>

          {/* Back-in-stock alert */}
          {isSoldOut && (
            <div className="p-4 bg-[var(--surface)] border border-[var(--border)] space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider">
                {dict.product.backInStockTitle}
              </p>
              {alertDone ? (
                <p className="text-xs text-accent font-medium">
                  {dict.product.backInStockDone}
                </p>
              ) : (
                <form onSubmit={handleStockAlert} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 bg-[var(--bg)] border border-[var(--border)] px-3 py-2 text-xs outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-4 py-2 text-[11px] font-bold uppercase tracking-wider"
                  >
                    {dict.product.backInStockBtn}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-stone-500">
            <div className="flex items-center gap-2 border border-[var(--border)] p-3">
              <Truck className="h-4 w-4 text-accent shrink-0" />
              <span>{locale === "ar" ? "شحن لكل مصر" : "Egypt-wide shipping"}</span>
            </div>
            <div className="flex items-center gap-2 border border-[var(--border)] p-3">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
              <span>{locale === "ar" ? "استبدال خلال ١٤ يوم" : "14-day easy returns"}</span>
            </div>
          </div>

          {/* Accordions */}
          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {[
              {
                key: "fabric",
                title: dict.product.fabricCare,
                body:
                  locale === "ar"
                    ? product.fabricAr ?? "قطن مصري فاخر ١٠٠٪."
                    : product.fabricEn ?? "100% Egyptian Cotton.",
              },
              {
                key: "fit",
                title: dict.product.fitRecommendation,
                body:
                  locale === "ar"
                    ? product.fitNoteAr ?? "قصة واسعة مريحة."
                    : product.fitNoteEn ?? "Relaxed boxy streetwear fit.",
              },
              {
                key: "delivery",
                title: dict.product.deliveryEstimate,
                body: dict.product.deliveryDetail,
              },
            ].map((acc) => (
              <div key={acc.key}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === acc.key ? "" : acc.key)
                  }
                  className="w-full py-4 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em]"
                >
                  {acc.title}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openAccordion === acc.key ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openAccordion === acc.key && (
                  <p className="pb-4 text-xs leading-relaxed text-stone-500">
                    {acc.body}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 pt-12 border-t border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl">
            {dict.product.writeReview}
          </h2>
          {reviewDone ? (
            <p className="text-sm text-accent font-medium">
              {dict.product.reviewPending}
            </p>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    aria-label={`${n} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= reviewRating
                          ? "fill-accent text-accent"
                          : "text-stone-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={4}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={
                  locale === "ar"
                    ? "شاركنا رأيك في الخامة والمقاس..."
                    : "Share your thoughts on fabric, weight, and fit..."
                }
                className="w-full bg-transparent border border-[var(--border)] p-3 text-sm outline-none focus:border-accent"
              />
              <button
                type="submit"
                className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] hover:bg-accent hover:text-white transition"
              >
                {dict.product.submitReview}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl">
            {dict.product.reviews} ({initialReviews.length})
          </h2>
          {initialReviews.length === 0 ? (
            <p className="text-sm text-stone-500">
              {locale === "ar"
                ? "كن أول من يقيّم هذه القطعة."
                : "No reviews yet. Be the first to review this piece."}
            </p>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {initialReviews.map((rev) => (
                <div key={rev.id} className="py-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {rev.userName}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      {formatDate(rev.createdAt, locale)}
                    </span>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-accent text-accent"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-stone-600 dark:text-stone-300">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Complete the look */}
      <section className="mt-20 pt-12 border-t border-[var(--border)]">
        <h2 className="font-editorial text-3xl sm:text-5xl mb-8">
          {dict.product.completeLook}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Sticky mobile ATC bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[var(--bg)] border-t border-[var(--border)] px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
        <div className="min-w-0">
          <p className="text-xs font-bold truncate">{title}</p>
          <p className="text-xs text-stone-500 tabular-nums">
            {formatEGP(activeVariant?.price ?? product.basePrice, locale)}
          </p>
        </div>
        <button
          type="button"
          disabled={isSoldOut}
          onClick={() => activeVariant && addToCart(activeVariant.id, 1)}
          className="bg-accent text-white px-6 py-3 text-xs font-bold uppercase tracking-wider shrink-0 disabled:bg-stone-500"
        >
          {isSoldOut ? dict.product.soldOut : dict.product.addToBag}
        </button>
      </div>

      {/* Image zoom modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[110] bg-offblack/95 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            aria-label="Close zoom"
            className="absolute top-6 end-6 text-ivory hover:text-accent"
          >
            <X className="h-7 w-7" />
          </button>
          <img
            src={mainImg}
            alt={title}
            className="max-h-[90vh] max-w-[92vw] object-contain"
          />
        </div>
      )}

      {/* Size guide modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-[110] bg-offblack/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[var(--bg)] border border-[var(--border)] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl">
                {dict.product.sizeGuide}
              </h3>
              <button type="button" onClick={() => setSizeGuideOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <table className="w-full text-xs border-collapse border border-[var(--border)]">
              <thead className="bg-[var(--surface)] uppercase tracking-wider">
                <tr>
                  <th className="border border-[var(--border)] p-2">Size</th>
                  <th className="border border-[var(--border)] p-2">Chest (cm)</th>
                  <th className="border border-[var(--border)] p-2">Length (cm)</th>
                </tr>
              </thead>
              <tbody className="text-center tabular-nums">
                <tr><td className="border border-[var(--border)] p-2 font-bold">S</td><td className="border border-[var(--border)] p-2">116</td><td className="border border-[var(--border)] p-2">68</td></tr>
                <tr><td className="border border-[var(--border)] p-2 font-bold">M</td><td className="border border-[var(--border)] p-2">122</td><td className="border border-[var(--border)] p-2">70</td></tr>
                <tr><td className="border border-[var(--border)] p-2 font-bold">L</td><td className="border border-[var(--border)] p-2">128</td><td className="border border-[var(--border)] p-2">72</td></tr>
                <tr><td className="border border-[var(--border)] p-2 font-bold">XL</td><td className="border border-[var(--border)] p-2">134</td><td className="border border-[var(--border)] p-2">74</td></tr>
              </tbody>
            </table>

            <div className="p-4 bg-[var(--surface)] space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider">
                {dict.product.fitRecommendation}
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span>Height (cm)</span>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full bg-[var(--bg)] border border-[var(--border)] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span>Weight (kg)</span>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full bg-[var(--bg)] border border-[var(--border)] px-3 py-2"
                  />
                </label>
              </div>
              <p className="text-sm">
                Recommended size:{" "}
                <strong className="text-accent text-base">{recommendedSize}</strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
