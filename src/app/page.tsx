import {
  listActiveDrops,
  listCategories,
  listProducts,
} from "@/lib/db/repository";
import { LOOKBOOK_SLIDES, SOCIAL_GALLERY } from "@/lib/db/seed-data";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, { items: bestsellers }, drops] = await Promise.all([
    listCategories(),
    listProducts({ bestseller: true, limit: 8 }),
    listActiveDrops(),
  ]);

  return (
    <HomeClient
      categories={categories}
      bestsellers={bestsellers}
      activeDrop={drops[0] ?? null}
      lookbookSlides={LOOKBOOK_SLIDES}
      socialGallery={SOCIAL_GALLERY}
    />
  );
}
