import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addCartItem,
  findUserBySessionToken,
  getCart,
  updateCartItemQty,
} from "@/lib/db/repository";
import {
  getGuestCartToken,
  getRawSessionToken,
  setGuestCartCookie,
} from "@/lib/security/auth";
import { generateToken } from "@/lib/security/password";

const addSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).optional().default(1),
});

const patchSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
});

export async function GET() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  const guestToken = await getGuestCartToken();
  const cart = await getCart(user?.id ?? null, guestToken);
  return NextResponse.json(cart);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = addSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid item data." }, { status: 400 });
    }

    const user = await findUserBySessionToken(await getRawSessionToken());
    let guestToken = await getGuestCartToken();
    let setNewCookie = false;
    if (!user && !guestToken) {
      guestToken = generateToken(16);
      setNewCookie = true;
    }

    const cart = await addCartItem(
      user?.id ?? null,
      guestToken,
      parsed.data.variantId,
      parsed.data.quantity
    );
    const res = NextResponse.json(cart);
    if (setNewCookie && guestToken) {
      setGuestCartCookie(res, guestToken);
    }
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not add item.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update data." }, { status: 400 });
  }
  const user = await findUserBySessionToken(await getRawSessionToken());
  const guestToken = await getGuestCartToken();
  const cart = await updateCartItemQty(
    user?.id ?? null,
    guestToken,
    parsed.data.itemId,
    parsed.data.quantity
  );
  return NextResponse.json(cart);
}
