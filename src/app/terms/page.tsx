import { BRAND } from "@/config/brand";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 lg:py-24 space-y-6">
      <h1 className="font-editorial text-5xl sm:text-6xl border-b border-[var(--border)] pb-6">
        TERMS OF SERVICE
      </h1>
      <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        By placing an order with {BRAND.legalName}, you agree to provide accurate
        delivery information. All prices are displayed in Egyptian Pounds (EGP).
        Stock is reserved upon checkout confirmation.
      </p>
    </div>
  );
}
