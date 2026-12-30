"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { CategoryRecord, ProductWithDetails } from "@/lib/types";
import { useApp } from "@/components/providers/AppProvider";
import { ProductCard } from "@/components/ui/ProductCard";
import { formatEGP } from "@/lib/format";

interface ShopClientProps {
  categories: CategoryRecord[];
  initialProducts: ProductWithDetails[];
  initialCategory: string;
  initialDrop: string;
  initialQuery: string;
}

const SIZES = ["S", "M", "L", "XL", "OS"];
const COLORS = ["Off-Black", "Warm Ivory", "Stone", "Burnt Orange"];

export function ShopClient({
  categories,
  initialProducts,
  initialCategory,
  initialDrop,
  initialQuery,
}: ShopClientProps) {
  const { locale, dict } = useApp();

  const [category, setCategory] = useState(initialCategory);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(500000); // 5,000 EGP
  const [sort, setSort] = useState<"featured" | "newest" | "price_asc" | "price_desc">("featured");
  const [search, setSearch] = useState(initialQuery);
  const [drop, setDrop] = useState(initialDrop);
  const [visibleCount, setVisibleCount] = useState(8);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = [...initialProducts];
    if (category && category !== "all") {
      const cat = categories.find((c) => c.slug === category);
      list = list.filter((p) => p.categoryId === (cat?.id ?? category));
    }
    if (drop) {
      list = list.filter((p) => p.dropTag?.toLowerCase() === drop.toLowerCase());
    }
    if (size) {
      list = list.filter((p) => p.variants.some((v) => v.size === size));
    }
    if (color) {
      list = list.filter((p) =>
        p.variants.some((v) => v.color.toLowerCase() === color.toLowerCase())
      );
    }
    if (inStockOnly) {
      list = list.filter((p) => p.variants.some((v) => v.stock > 0));
    }
    list = list.filter((p) => p.basePrice <= maxPrice);
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.nameEn.toLowerCase().includes(q) ||
          p.nameAr.toLowerCase().includes(q) ||
          p.descriptionEn.toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case "price_asc":
        list.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price_desc":
        list.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "newest":
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }, [initialProducts, categories, category, drop, size, color, inStockOnly, maxPrice, search, sort]);

  const clearAll = () => {
    setCategory("all");
    setSize("");
    setColor("");
    setInStockOnly(false);
    setMaxPrice(500000);
    setSearch("");
    setDrop("");
  };

  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      {/* Header */}
      <div className="border-b border-[var(--border)] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-5xl sm:text-7xl">
            {drop ? drop : dict.shop.title}
          </h1>
          <p className="text-sm text-stone-500 mt-2">{dict.shop.subtitle}</p>
        </div>
        <p className="text-xs uppercase tracking-widest text-stone-500">
          {dict.shop.showing} {shown.length} {dict.shop.of} {filtered.length}{" "}
          {dict.shop.pieces}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="inline-flex items-center gap-2 border border-[var(--border)] px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:border-accent transition"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {dict.shop.filters}
          </button>

          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition ${
              category === "all"
                ? "bg-offblack text-ivory border-offblack dark:bg-ivory dark:text-offblack"
                : "border-[var(--border)] hover:border-accent"
            }`}
          >
            {dict.shop.allCategories}
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition ${
                category === cat.slug
                  ? "bg-offblack text-ivory border-offblack dark:bg-ivory dark:text-offblack"
                  : "border-[var(--border)] hover:border-accent"
              }`}
            >
              {locale === "ar" ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.nav.searchPlaceholder}
            className="w-44 sm:w-56 bg-transparent border border-[var(--border)] px-3 py-2 text-xs outline-none focus:border-accent"
          />
          <select
            aria-label={dict.shop.sort}
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2 text-xs font-semibold uppercase tracking-wider outline-none focus:border-accent"
          >
            <option value="featured">{dict.shop.sortFeatured}</option>
            <option value="newest">{dict.shop.sortNewest}</option>
            <option value="price_asc">{dict.shop.sortPriceAsc}</option>
            <option value="price_desc">{dict.shop.sortPriceDesc}</option>
          </select>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="mb-10 p-6 bg-[var(--surface)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3">
              {dict.shop.size}
            </p>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(size === s ? "" : s)}
                  className={`px-3 py-1.5 text-xs font-bold border transition ${
                    size === s
                      ? "bg-accent text-white border-accent"
                      : "border-[var(--border)]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3">
              {dict.shop.color}
            </p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(color === c ? "" : c)}
                  className={`px-3 py-1.5 text-xs border transition ${
                    color === c
                      ? "bg-accent text-white border-accent"
                      : "border-[var(--border)]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3">
              {dict.shop.maxPrice}: {formatEGP(maxPrice, locale)}
            </p>
            <input
              type="range"
              min={50000}
              max={500000}
              step={25000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#E4571E]"
            />
          </div>

          <div className="flex flex-col justify-between gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#E4571E] h-4 w-4"
              />
              {dict.shop.inStockOnly}
            </label>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              {dict.shop.clearFilters}
            </button>
          </div>
        </div>
      )}

      {/* Grid / Empty state */}
      {filtered.length === 0 ? (
        <div className="py-24 text-center border border-dashed border-[var(--border)]">
          <h2 className="font-editorial text-3xl mb-2">{dict.shop.emptyTitle}</h2>
          <p className="text-sm text-stone-500 mb-6">{dict.shop.emptyBody}</p>
          <button
            type="button"
            onClick={clearAll}
            className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-6 py-3 text-xs font-bold uppercase tracking-[0.2em]"
          >
            {dict.shop.clearFilters}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {shown.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-14 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((v) => v + 8)}
                className="border border-[var(--fg)] px-10 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-[var(--fg)] hover:text-[var(--bg)] transition"
              >
                {dict.shop.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
