import { NextResponse } from "next/server";
import {
  listActiveBanners,
  listActiveDrops,
  listCategories,
  listShippingZones,
} from "@/lib/db/repository";

export async function GET() {
  const [categories, shippingZones, banners, drops] = await Promise.all([
    listCategories(),
    listShippingZones(),
    listActiveBanners(),
    listActiveDrops(),
  ]);
  return NextResponse.json({ categories, shippingZones, banners, drops });
}
