"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { formatEGP } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

export function CartDrawer() {
  const {
    locale,
    dict,
    cartOpen,
    setCartOpen,
    cartItems,
    cartSubtotal,
    updateCartQty,
    appliedCoupon,
    setAppliedCoupon,
    toast,
  } = useApp();

  const [promo, setPromo] = useState("");
  const [applying, setApplying] = useState(false);

  if (!cartOpen) return null;

  const freeThreshold = BRAND.freeShippingThresholdPiasters;
  const remaining = Math.max(0, freeThreshold - cartSubtotal);
  const progress = Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100));
  const discount = appliedCoupon?.discount ?? 0;
  const estTotal = Math.max(0, cartSubtotal - discount);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promo.trim()) return;
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promo.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Invalid code", "error");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({ code: data.code, discount: data.discount });
        toast(`${data.code} applied!`);
      }
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-offblack/65 backdrop-blur-sm">
      <div className="flex-1" onClick={() => setCartOpen(false)} />
      <aside
        role="dialog"
        aria-label={dict.cart.title}
        className="w-full max-w-md bg-[var(--bg)] h-full flex flex-col border-s border-[var(--border)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4" />
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              {dict.cart.title} ({cartItems.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            aria-label={dict.nav.close}
            onClick={() => setCartOpen(false)}
            className="p-1 hover:text-accent transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping bar */}
        <div className="px-6 py-3.5 bg-[var(--surface)] border-b border-[var(--border)]">
          <p className="text-[11px] font-medium uppercase tracking-wider mb-2">
            {remaining === 0
              ? dict.cart.freeShippingUnlocked
              : dict.cart.freeShippingRemaining.replace(
                  "{amount}",
                  formatEGP(remaining, locale)
                )}
          </p>
          <div className="h-1 w-full bg-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-stone-400 mb-4 stroke-[1.25]" />
              <p className="font-semibold text-base mb-1">{dict.cart.emptyTitle}</p>
              <p className="text-xs text-stone-500 max-w-xs mb-6">
                {dict.cart.emptyBody}
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-8 py-3 text-xs font-bold uppercase tracking-[0.2em] hover:bg-accent hover:text-white transition"
              >
                {dict.cart.exploreBtn}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {cartItems.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="h-28 w-22 shrink-0 bg-stone-200 overflow-hidden"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.nameEn}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="text-sm font-medium hover:text-accent transition"
                        >
                          {locale === "ar" ? item.nameAr : item.nameEn}
                        </Link>
                        <p className="text-[11px] uppercase tracking-wider text-stone-500 mt-0.5">
                          {item.color} / {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={dict.cart.remove}
                        onClick={() => updateCartQty(item.id, 0)}
                        className="text-stone-400 hover:text-accent transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-[var(--border)]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          className="px-2.5 py-1 hover:bg-[var(--surface)]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="px-2.5 py-1 hover:bg-[var(--surface)] disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatEGP(item.unitPrice * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-[var(--border)] px-6 py-5 bg-[var(--bg)] space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder={dict.cart.promoPlaceholder}
                className="flex-1 bg-transparent border border-[var(--border)] px-3 py-2 text-xs uppercase outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={applying}
                className="border border-[var(--fg)] px-4 py-2 text-[11px] font-bold uppercase tracking-wider hover:bg-[var(--fg)] hover:text-[var(--bg)] transition"
              >
                {dict.cart.apply}
              </button>
            </form>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">{dict.cart.subtotal}</span>
                <span className="font-semibold tabular-nums">
                  {formatEGP(cartSubtotal, locale)}
                </span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-accent">
                  <span>
                    {dict.cart.discount} ({appliedCoupon.code})
                  </span>
                  <span className="font-semibold tabular-nums">
                    -{formatEGP(appliedCoupon.discount, locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-500">{dict.cart.shipping}</span>
                <span className="text-stone-500">
                  {remaining === 0
                    ? dict.common.free
                    : dict.cart.calculatedAtCheckout}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--border)] text-sm font-bold">
                <span>{dict.cart.total}</span>
                <span className="tabular-nums">{formatEGP(estTotal, locale)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="block w-full bg-accent text-white text-center py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition"
            >
              {dict.cart.checkoutBtn}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
