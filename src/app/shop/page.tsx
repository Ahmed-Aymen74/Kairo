import { listCategories, listProducts } from "@/lib/db/repository";
import { ShopClient } from "@/components/shop/ShopClient";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; drop?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const [categories, initial] = await Promise.all([
    listCategories(),
    listProducts({
      category: sp.category,
      drop: sp.drop,
      search: sp.q,
    }),
  ]);

  return (
    <ShopClient
      categories={categories}
      initialProducts={initial.items}
      initialCategory={sp.category ?? "all"}
      initialDrop={sp.drop ?? ""}
      initialQuery={sp.q ?? ""}
    />
  );
}
