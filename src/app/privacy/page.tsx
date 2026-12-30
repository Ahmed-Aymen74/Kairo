import { BRAND } from "@/config/brand";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 lg:py-24 space-y-6">
      <h1 className="font-editorial text-5xl sm:text-6xl border-b border-[var(--border)] pb-6">
        PRIVACY POLICY
      </h1>
      <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        {BRAND.legalName} respects your privacy. We collect only the information
        required to fulfill orders, maintain your account, and improve your
        shopping experience. Payment card details are processed exclusively by
        our PCI-compliant payment provider (Paymob) and never touch our servers.
      </p>
      <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
        You may delete your account or update your notification preferences at
        any time from your Account settings.
      </p>
    </div>
  );
}
