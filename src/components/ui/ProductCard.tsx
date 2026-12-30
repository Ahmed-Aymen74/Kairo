"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import type { ProductWithDetails } from "@/lib/types";
import { formatEGP } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

export function ProductCard({ product }: { product: ProductWithDetails }) {
  const { locale, dict, addToCart, wishlistIds, toggleWishlist } = useApp();
  const [hovered, setHovered] = useState(false);

  const primaryImg = product.images[0]?.url;
  const secondaryImg = product.images[1]?.url ?? primaryImg;
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const isSoldOut = totalStock === 0;
  const isSaved = wishlistIds.includes(product.id);
  const firstInStock = product.variants.find((v) => v.stock > 0);
  const title = locale === "ar" ? product.nameAr : product.nameEn;

  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.color, v.colorHex])).entries()
  );

  return (
    <article
      className="group relative flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          {primaryImg && (
            <img
              src={hovered && secondaryImg ? secondaryImg : primaryImg}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
        </Link>

        {/* Top badges */}
        <div className="pointer-events-none absolute top-3 start-3 flex flex-col gap-1.5">
          {product.dropTag && (
            <span className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
              {product.dropTag}
            </span>
          )}
          {isSoldOut && (
            <span className="bg-accent text-white px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
              {dict.shop.soldOut}
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          aria-label={isSaved ? dict.product.wishlistSaved : dict.product.wishlistSave}
          onClick={() => toggleWishlist(product.id)}
          className="absolute top-3 end-3 flex h-8 w-8 items-center justify-center bg-ivory/90 text-offblack backdrop-blur-sm transition hover:bg-accent hover:text-white dark:bg-offblack/80 dark:text-ivory"
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-current text-accent" : ""}`} />
        </button>

        {/* Quick add overlay on hover */}
        {!isSoldOut && firstInStock && (
          <button
            type="button"
            onClick={() => addToCart(firstInStock.id, 1)}
            className="absolute bottom-0 inset-x-0 flex items-center justify-center gap-2 bg-offblack/95 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-accent dark:bg-ivory dark:text-offblack dark:hover:bg-accent dark:hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            {dict.shop.quickAdd} ({firstInStock.size})
          </button>
        )}
      </div>

      {/* Meta */}
      <div className="mt-3 flex items-start justify-between gap-2">
        <Link
          href={`/product/${product.slug}`}
          className="text-sm font-medium tracking-tight hover:text-accent transition"
        >
          {title}
        </Link>
        <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
          {formatEGP(product.basePrice, locale)}
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {uniqueColors.map(([name, hex]) => (
            <span
              key={name}
              title={name}
              className="h-3 w-3 border border-stone-400"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
        <span className="text-[11px] uppercase tracking-wider text-stone-500">
          {isSoldOut
            ? dict.shop.soldOut
            : `${product.variants.filter((v) => v.stock > 0).length} ${
                locale === "ar" ? "خيارات" : "variants"
              }`}
        </span>
      </div>
    </article>
  );
}
