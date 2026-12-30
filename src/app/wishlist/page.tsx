"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ProductWithDetails } from "@/lib/types";
import { useApp } from "@/components/providers/AppProvider";
import { ProductCard } from "@/components/ui/ProductCard";

export default function WishlistPage() {
  const { locale, dict, user } = useApp();
  const [items, setItems] = useState<ProductWithDetails[]>([]);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .catch(() => {});
  }, [user]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <h1 className="font-editorial text-5xl sm:text-7xl border-b border-[var(--border)] pb-6 mb-10">
        {dict.nav.wishlist}
      </h1>
      {!user ? (
        <div className="py-16 text-center border border-dashed border-[var(--border)] space-y-4">
          <p className="text-sm text-stone-500">
            {locale === "ar"
              ? "سجّل الدخول لعرض وحفظ قائمة المفضلة."
              : "Sign in to save and sync your wishlist across devices."}
          </p>
          <Link
            href="/account"
            className="inline-block bg-accent text-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em]"
          >
            {dict.account.login}
          </Link>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[var(--border)] space-y-4">
          <p className="text-sm text-stone-500">
            {locale === "ar" ? "لا توجد قطع محفوظة بعد." : "No saved pieces yet."}
          </p>
          <Link
            href="/shop"
            className="inline-block border border-[var(--fg)] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em]"
          >
            {dict.cart.exploreBtn}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
