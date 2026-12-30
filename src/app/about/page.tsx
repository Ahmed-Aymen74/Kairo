import { BRAND } from "@/config/brand";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 lg:py-24 space-y-12">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-accent mb-3">
          OUR MANIFESTO
        </p>
        <h1 className="font-editorial text-5xl sm:text-7xl">
          CUT IN CAIRO. GLOBALLY WORN.
        </h1>
      </div>
      <img
        src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85"
        alt="KAIRO Studio"
        className="w-full aspect-[16/9] object-cover"
      />
      <div className="space-y-6 text-base leading-relaxed text-stone-600 dark:text-stone-300">
        <p>
          {BRAND.name} was founded in Cairo with a single rule: build heavyweight
          streetwear with the precision of an international fashion house, milled
          from the finest Egyptian cotton in the world.
        </p>
        <p>
          Every garment is knit in Mahalla, cut in numbered small batches, and
          never mass-produced. From 480gsm brushed fleece to matte ripstop cargos,
          every silhouette is designed around movement, proportion, and permanence.
        </p>
      </div>
    </div>
  );
}
