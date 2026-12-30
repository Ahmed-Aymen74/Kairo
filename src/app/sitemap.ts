import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/db/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { items } = await listProducts();

  const staticRoutes = [
    "",
    "/shop",
    "/lookbook",
    "/about",
    "/contact",
    "/track",
    "/faq",
    "/shipping-returns",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));

  const productRoutes = items.map((p) => ({
    url: `${base}/product/${p.slug}`,
    lastModified: new Date(p.updatedAt),
  }));

  return [...staticRoutes, ...productRoutes];
}
