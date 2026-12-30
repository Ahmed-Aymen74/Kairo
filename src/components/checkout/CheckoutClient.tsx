"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Banknote, Smartphone, Landmark } from "lucide-react";
import type { OrderWithDetails, PaymentMethod, ShippingZoneRecord } from "@/lib/types";
import { BRAND } from "@/config/brand";
import { formatEGP } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

export function CheckoutClient({
  shippingZones,
}: {
  shippingZones: ShippingZoneRecord[];
}) {
  const {
    locale,
    dict,
    user,
    cartItems,
    cartSubtotal,
    appliedCoupon,
    setAppliedCoupon,
    refreshCart,
    toast,
  } = useApp();

  const [fullName, setFullName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [governorate, setGovernorate] = useState("Cairo");
  const [city, setCity] = useState("");
  const [street, setStreet] = useState("");
  const [building, setBuilding] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderWithDetails | null>(
    null
  );

  const selectedZone = shippingZones.find((z) => z.governorate === governorate);
  const discount = appliedCoupon?.discount ?? 0;
  const freeShipping =
    cartSubtotal - discount >= BRAND.freeShippingThresholdPiasters;
  const shippingFee = freeShipping ? 0 : selectedZone?.fee ?? 9000;
  const total = Math.max(0, cartSubtotal - discount + shippingFee);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          governorate,
          city,
          street,
          building,
          notes,
          paymentMethod,
          couponCode: appliedCoupon?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? dict.common.error, "error");
        return;
      }
      setConfirmedOrder(data.order);
      setAppliedCoupon(null);
      await refreshCart();
      toast(dict.checkout.confirmedTitle);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-6">
        <CheckCircle2 className="h-16 w-16 text-accent mx-auto" />
        <h1 className="font-editorial text-5xl sm:text-6xl">
          {dict.checkout.confirmedTitle}
        </h1>
        <p className="text-sm text-stone-500">{dict.checkout.confirmedSub}</p>
        <div className="p-6 bg-[var(--surface)] border border-[var(--border)] space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-stone-500">
            {dict.checkout.orderNumber}
          </p>
          <p className="font-editorial text-3xl text-accent">
            {confirmedOrder.orderNumber}
          </p>
          <p className="text-sm font-semibold tabular-nums pt-2">
            {dict.cart.total}: {formatEGP(confirmedOrder.total, locale)}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link
            href={`/track?orderNumber=${encodeURIComponent(confirmedOrder.orderNumber)}&email=${encodeURIComponent(confirmedOrder.email)}`}
            className="bg-accent text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em]"
          >
            {dict.checkout.trackOrderBtn}
          </Link>
          <Link
            href="/shop"
            className="border border-[var(--fg)] px-8 py-4 text-xs font-bold uppercase tracking-[0.22em]"
          >
            {dict.checkout.continueShopping}
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
        <h1 className="font-editorial text-4xl">{dict.cart.emptyTitle}</h1>
        <p className="text-sm text-stone-500">{dict.cart.emptyBody}</p>
        <Link
          href="/shop"
          className="inline-block bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-8 py-4 text-xs font-bold uppercase tracking-[0.22em]"
        >
          {dict.cart.exploreBtn}
        </Link>
      </div>
    );
  }

  const methods: Array<{
    id: PaymentMethod;
    title: string;
    desc: string;
    icon: typeof Banknote;
  }> = [
    { id: "cod", title: dict.checkout.cod, desc: dict.checkout.codDesc, icon: Banknote },
    { id: "card", title: dict.checkout.card, desc: dict.checkout.cardDesc, icon: CreditCard },
    { id: "wallet", title: dict.checkout.wallet, desc: dict.checkout.walletDesc, icon: Smartphone },
    { id: "instapay", title: dict.checkout.instapay, desc: dict.checkout.instapayDesc, icon: Landmark },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <h1 className="font-editorial text-5xl sm:text-7xl mb-10 border-b border-[var(--border)] pb-6">
        {dict.checkout.title}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14"
      >
        {/* Left: Form */}
        <div className="lg:col-span-7 space-y-10">
          {/* Contact */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              01. {dict.checkout.contactInfo}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={dict.checkout.fullName}
                className="bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={dict.checkout.email}
                className="bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={dict.checkout.phone}
                className="sm:col-span-2 bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
          </section>

          {/* Shipping */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              02. {dict.checkout.shippingAddress}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="bg-[var(--bg)] border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              >
                {shippingZones.map((z) => (
                  <option key={z.id} value={z.governorate}>
                    {locale === "ar" ? z.governorateAr : z.governorate} (
                    {formatEGP(z.fee, locale)})
                  </option>
                ))}
              </select>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={dict.checkout.city}
                className="bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <input
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder={dict.checkout.street}
                className="sm:col-span-2 bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <input
                required
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder={dict.checkout.building}
                className="bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={dict.checkout.notes}
                className="bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
          </section>

          {/* Payment */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              03. {dict.checkout.paymentMethod}
            </h2>
            <div className="space-y-3">
              {methods.map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <label
                    key={m.id}
                    className={`flex items-start gap-4 border p-4 cursor-pointer transition ${
                      active
                        ? "border-accent bg-[var(--surface)]"
                        : "border-[var(--border)] hover:border-stone-500"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setPaymentMethod(m.id)}
                      className="mt-1 accent-[#E4571E]"
                    />
                    <Icon className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold">{m.title}</p>
                      <p className="text-xs text-stone-500">{m.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Order summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[var(--border)] bg-[var(--surface)] p-6 space-y-6 lg:sticky lg:top-24">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              {dict.checkout.orderSummary}
            </h2>
            <ul className="divide-y divide-[var(--border)] max-h-80 overflow-y-auto">
              {cartItems.map((item) => (
                <li key={item.id} className="flex gap-3 py-3">
                  <img
                    src={item.imageUrl}
                    alt={item.nameEn}
                    className="h-18 w-14 object-cover bg-stone-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">
                      {locale === "ar" ? item.nameAr : item.nameEn}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {item.color} / {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold tabular-nums">
                    {formatEGP(item.unitPrice * item.quantity, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-xs border-t border-[var(--border)] pt-4">
              <div className="flex justify-between">
                <span className="text-stone-500">{dict.cart.subtotal}</span>
                <span className="tabular-nums font-semibold">
                  {formatEGP(cartSubtotal, locale)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-accent">
                  <span>
                    {dict.cart.discount} ({appliedCoupon?.code})
                  </span>
                  <span className="tabular-nums font-semibold">
                    -{formatEGP(discount, locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-500">
                  {dict.cart.shipping} ({selectedZone?.estimatedDays ?? "2-3 days"})
                </span>
                <span className="tabular-nums font-semibold">
                  {shippingFee === 0
                    ? dict.common.free
                    : formatEGP(shippingFee, locale)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 border-t border-[var(--border)]">
                <span>{dict.cart.total}</span>
                <span className="tabular-nums">{formatEGP(total, locale)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition disabled:opacity-60"
            >
              {submitting ? dict.checkout.processing : dict.checkout.placeOrder}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
