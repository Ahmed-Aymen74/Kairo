import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createOrder,
  findUserBySessionToken,
  listUserOrders,
} from "@/lib/db/repository";
import { getGuestCartToken, getRawSessionToken } from "@/lib/security/auth";

const createOrderSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  phone: z.string().min(8),
  governorate: z.string().min(2),
  city: z.string().min(2),
  street: z.string().min(3),
  building: z.string().min(1),
  paymentMethod: z.enum(["cod", "card", "wallet", "instapay"]),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await listUserOrders(user.id);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required checkout fields." },
        { status: 400 }
      );
    }

    const user = await findUserBySessionToken(await getRawSessionToken());
    const guestToken = await getGuestCartToken();

    const order = await createOrder({
      userId: user?.id ?? null,
      guestToken,
      email: parsed.data.email,
      address: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        governorate: parsed.data.governorate,
        city: parsed.data.city,
        street: parsed.data.street,
        building: parsed.data.building,
      },
      paymentMethod: parsed.data.paymentMethod,
      couponCode: parsed.data.couponCode,
      notes: parsed.data.notes,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Order placement failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
