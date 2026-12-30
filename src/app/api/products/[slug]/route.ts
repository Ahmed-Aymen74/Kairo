import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug, listProductReviews } from "@/lib/db/repository";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const reviews = await listProductReviews(product.id);
  return NextResponse.json({ product, reviews });
}
