import { NextRequest, NextResponse } from "next/server";
import { trackOrder } from "@/lib/db/repository";

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("orderNumber") ?? "";
  const email = req.nextUrl.searchParams.get("email") ?? "";
  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Order number and email are required." },
      { status: 400 }
    );
  }
  const order = await trackOrder(orderNumber, email);
  if (!order) {
    return NextResponse.json(
      { error: "No matching order found. Check your order number and email." },
      { status: 404 }
    );
  }
  return NextResponse.json({ order });
}
