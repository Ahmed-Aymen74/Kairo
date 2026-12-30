import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createReview, findUserBySessionToken } from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

const schema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(800),
});

export async function POST(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to submit a review." },
      { status: 401 }
    );
  }
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a rating and a short review comment." },
      { status: 400 }
    );
  }
  const review = await createReview({
    userId: user.id,
    userName: user.name,
    productId: parsed.data.productId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });
  return NextResponse.json({ review }, { status: 201 });
}
