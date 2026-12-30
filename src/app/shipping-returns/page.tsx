export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 lg:py-24 space-y-8">
      <h1 className="font-editorial text-5xl sm:text-6xl border-b border-[var(--border)] pb-6">
        SHIPPING & RETURNS
      </h1>
      <div className="space-y-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        <p>
          <strong>Cairo & Giza:</strong> EGP 65 — delivered within 1–2 business days.
        </p>
        <p>
          <strong>Alexandria & Delta:</strong> EGP 80–95 — delivered within 2–3 business days.
        </p>
        <p>
          <strong>Upper Egypt & Red Sea:</strong> EGP 110–130 — delivered within 3–5 business days.
        </p>
        <p>
          <strong>Free Shipping:</strong> Automatically unlocked on all orders above EGP 3,500.
        </p>
        <p>
          <strong>Returns & Exchanges:</strong> Requests are accepted within 14 days of delivery for unworn, unwashed items in original packaging.
        </p>
      </div>
    </div>
  );
}
