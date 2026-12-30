import { MessageCircle, Mail, MapPin } from "lucide-react";
import { BRAND } from "@/config/brand";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 lg:py-24 space-y-12">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-accent mb-2">
          CONCIERGE
        </p>
        <h1 className="font-editorial text-5xl sm:text-7xl">CONTACT US</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href={`https://wa.me/${BRAND.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="border border-[var(--border)] p-6 space-y-3 hover:border-accent transition"
        >
          <MessageCircle className="h-6 w-6 text-accent" />
          <h2 className="font-bold uppercase tracking-wider text-sm">WhatsApp</h2>
          <p className="text-xs text-stone-500">{BRAND.phone}</p>
        </a>
        <div className="border border-[var(--border)] p-6 space-y-3">
          <Mail className="h-6 w-6 text-accent" />
          <h2 className="font-bold uppercase tracking-wider text-sm">Email</h2>
          <p className="text-xs text-stone-500">{BRAND.email}</p>
        </div>
        <div className="border border-[var(--border)] p-6 space-y-3">
          <MapPin className="h-6 w-6 text-accent" />
          <h2 className="font-bold uppercase tracking-wider text-sm">Atelier</h2>
          <p className="text-xs text-stone-500">{BRAND.addressEn}</p>
        </div>
      </div>

      <a
        href={`https://wa.me/${BRAND.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 bg-accent text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition"
      >
        <MessageCircle className="h-4 w-4" />
        Chat on WhatsApp
      </a>
    </div>
  );
}
