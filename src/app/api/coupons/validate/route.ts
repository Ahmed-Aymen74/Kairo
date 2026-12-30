import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateCouponCode } from "@/lib/db/repository";

const schema = z.object({
  code: z.string().min(1).max(40),
  subtotal: z.number().int().min(0),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid promo code." }, { status: 400 });
  }
  const result = await validateCouponCode(parsed.data.code, parsed.data.subtotal);
  if (!result.valid) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    valid: true,
    code: result.coupon.code,
    discount: result.discount,
  });
}
