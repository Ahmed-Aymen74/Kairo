const FAQS = [
  {
    q: "How long does delivery take across Egypt?",
    a: "Cairo & Giza orders arrive in 1–2 business days. Alexandria, Delta, and Upper Egypt take 2–4 business days via Bosta Express.",
  },
  {
    q: "Do you offer free shipping?",
    a: "Yes — orders over EGP 3,500 qualify for free shipping across all Egyptian governorates.",
  },
  {
    q: "Can I pay with Cash on Delivery, Card, or InstaPay?",
    a: "Yes. We support Cash on Delivery (COD), Visa/Mastercard/Meeza via Paymob, mobile wallets, and InstaPay.",
  },
  {
    q: "What is your return & exchange policy?",
    a: "Unworn items with original tags may be exchanged or returned within 14 days of delivery.",
  },
  {
    q: "Will sold-out drops restock?",
    a: "Most numbered drops are limited. Use the Back-in-Stock alert on the product page to get notified immediately if a restock happens.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 lg:py-24 space-y-10">
      <h1 className="font-editorial text-5xl sm:text-7xl border-b border-[var(--border)] pb-6">
        FAQ
      </h1>
      <div className="divide-y divide-[var(--border)]">
        {FAQS.map((item) => (
          <div key={item.q} className="py-6 space-y-2">
            <h2 className="text-base font-bold">{item.q}</h2>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
