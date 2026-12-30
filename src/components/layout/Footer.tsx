"use client";

import Link from "next/link";
import { BRAND } from "@/config/brand";
import { useApp } from "@/components/providers/AppProvider";

export function Footer() {
  const { locale, dict } = useApp();

  return (
    <footer className="bg-offblack text-ivory border-t border-stone-800 mt-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 lg:gap-12">
          <div className="col-span-2 md:col-span-4 space-y-4">
            <p className="font-editorial text-5xl tracking-[0.04em]">
              {locale === "ar" ? BRAND.nameAr : BRAND.name}
            </p>
            <p className="text-xs leading-relaxed text-stone-400 max-w-xs">
              {locale === "ar" ? BRAND.taglineAr : BRAND.taglineEn}
            </p>
            <p className="text-xs text-stone-500">
              {locale === "ar" ? BRAND.addressAr : BRAND.addressEn}
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-400">
              {dict.footer.shop}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/shop" className="hover:text-accent transition">
                  {dict.nav.shop}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=hoodies"
                  className="hover:text-accent transition"
                >
                  {locale === "ar" ? "هوديز" : "Hoodies"}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=bottoms"
                  className="hover:text-accent transition"
                >
                  {locale === "ar" ? "كارجو وبناطيل" : "Cargos"}
                </Link>
              </li>
              <li>
                <Link href="/lookbook" className="hover:text-accent transition">
                  {dict.nav.lookbook}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-400">
              {dict.footer.support}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/track" className="hover:text-accent transition">
                  {dict.footer.track}
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="hover:text-accent transition"
                >
                  {dict.footer.shippingReturns}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-accent transition">
                  {dict.footer.faq}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-accent transition">
                  {dict.footer.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-400">
              {dict.footer.legal}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/privacy" className="hover:text-accent transition">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-accent transition">
                  {dict.footer.terms}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-accent transition">
                  {dict.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-400">
              {dict.footer.connect}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={`https://wa.me/${BRAND.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-accent transition"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-accent transition"
                >
                  {BRAND.instagram}
                </a>
              </li>
              <li className="text-stone-400">{BRAND.email}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-stone-500">
          <p>
            © {new Date().getFullYear()} {BRAND.legalName}. {dict.footer.rights}
          </p>
          <div className="flex items-center gap-4 uppercase tracking-wider">
            <span>COD</span>
            <span>Paymob</span>
            <span>InstaPay</span>
            <span>EGP</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
