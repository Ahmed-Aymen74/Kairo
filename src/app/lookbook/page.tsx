import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LOOKBOOK_SLIDES } from "@/lib/db/seed-data";

export default function LookbookPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-20 space-y-16">
      <div className="border-b border-[var(--border)] pb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-accent mb-2">
          ARCHIVE 2026
        </p>
        <h1 className="font-editorial text-5xl sm:text-8xl">THE LOOKBOOK</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {LOOKBOOK_SLIDES.map((slide) => (
          <article key={slide.id} className="space-y-4">
            <div className="relative aspect-[3/4] overflow-hidden bg-stone-900">
              <img
                src={slide.imageUrl}
                alt={slide.titleEn}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-2">
              <h2 className="font-editorial text-3xl">{slide.titleEn}</h2>
              <p className="text-sm text-stone-500">{slide.subtitleEn}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {slide.hotspots.map((h) => (
                  <Link
                    key={h.productSlug}
                    href={`/product/${h.productSlug}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--border)] px-3.5 py-2 text-xs font-bold uppercase tracking-wider hover:border-accent hover:text-accent transition"
                  >
                    {h.labelEn}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
