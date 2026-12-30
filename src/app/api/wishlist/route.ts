import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  findUserBySessionToken,
  listWishlistProducts,
  toggleWishlistItem,
} from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

export async function GET() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) {
    return NextResponse.json({ items: [] });
  }
  const items = await listWishlistProducts(user.id);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to save items to your wishlist." },
      { status: 401 }
    );
  }
  const parsed = z.object({ productId: z.string().min(1) }).safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product." }, { status: 400 });
  }
  const res = await toggleWishlistItem(user.id, parsed.data.productId);
  return NextResponse.json(res);
}
