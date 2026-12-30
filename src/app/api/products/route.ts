import { NextRequest, NextResponse } from "next/server";
import { listProducts } from "@/lib/db/repository";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const sortParam = sp.get("sort");
  const sort =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "newest"
      ? sortParam
      : "featured";

  const result = await listProducts({
    category: sp.get("category") ?? undefined,
    size: sp.get("size") ?? undefined,
    color: sp.get("color") ?? undefined,
    minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
    maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    inStock: sp.get("inStock") === "true",
    search: sp.get("q") ?? undefined,
    drop: sp.get("drop") ?? undefined,
    featured: sp.get("featured") === "true",
    bestseller: sp.get("bestseller") === "true",
    sort,
    limit: sp.get("limit") ? Number(sp.get("limit")) : undefined,
    offset: sp.get("offset") ? Number(sp.get("offset")) : undefined,
  });

  return NextResponse.json(result);
}
