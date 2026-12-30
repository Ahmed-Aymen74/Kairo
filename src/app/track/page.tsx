"use client";

import { useState } from "react";
import { PackageCheck, Truck } from "lucide-react";
import type { OrderWithDetails } from "@/lib/types";
import { formatDate, formatEGP } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

const STEPS = ["pending", "confirmed", "packed", "shipped", "delivered"];

export default function TrackOrderPage() {
  const { locale, dict, toast } = useApp();
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<OrderWithDetails | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Order not found.", "error");
        return;
      }
      setOrder(data.order);
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order ? Math.max(0, STEPS.indexOf(order.status)) : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 lg:py-24 space-y-10">
      <div className="text-center space-y-3">
        <h1 className="font-editorial text-5xl sm:text-6xl">{dict.nav.track}</h1>
        <p className="text-sm text-stone-500">
          {locale === "ar"
            ? "أدخل رقم الطلب والبريد الإلكتروني لتتبع شحنتك."
            : "Enter your order number and email address to check live delivery status."}
        </p>
      </div>

      <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="KRO-2026-1001"
          className="bg-transparent border border-[var(--border)] px-4 py-3.5 text-sm outline-none focus:border-accent"
        />
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="omar@kairo.eg"
          className="bg-transparent border border-[var(--border)] px-4 py-3.5 text-sm outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-accent text-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-accent-hover transition"
        >
          {loading ? dict.common.loading : dict.checkout.trackOrderBtn}
        </button>
      </form>

      {order && (
        <div className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-500">
                {order.orderNumber} · {formatDate(order.createdAt, locale)}
              </p>
              <p className="text-xl font-bold mt-1 uppercase text-accent">
                {order.status}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Truck className="h-4 w-4 text-accent" />
              <span>
                {order.shipments[0]?.courier ?? "Bosta Express"}
                {order.shipments[0]?.trackingNumber
                  ? ` · ${order.shipments[0].trackingNumber}`
                  : ""}
              </span>
            </div>
          </div>

          {/* Progress stepper */}
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((s, idx) => {
              const done = idx <= currentIdx;
              return (
                <div key={s} className="space-y-2 text-center">
                  <div
                    className={`h-1.5 w-full ${
                      done ? "bg-accent" : "bg-[var(--border)]"
                    }`}
                  />
                  <span
                    className={`text-[10px] uppercase tracking-wider font-bold ${
                      done ? "text-[var(--fg)]" : "text-stone-400"
                    }`}
                  >
                    {s}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.nameSnapshot} ({item.color} / {item.size}) × {item.quantity}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatEGP(item.unitPrice * item.quantity, locale)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-[var(--border)] font-bold">
              <span className="inline-flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-accent" />
                {dict.cart.total}
              </span>
              <span className="tabular-nums">{formatEGP(order.total, locale)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
