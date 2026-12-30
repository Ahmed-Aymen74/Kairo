import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createStockAlert } from "@/lib/db/repository";

const schema = z.object({
  variantId: z.string().min(1),
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const alert = await createStockAlert(parsed.data.variantId, parsed.data.email);
  return NextResponse.json({ alert }, { status: 201 });
}
