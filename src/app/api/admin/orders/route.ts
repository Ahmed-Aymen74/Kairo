import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  adminListAllOrders,
  adminUpdateOrder,
  findUserBySessionToken,
} from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

async function requireStaff() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user || (user.role !== "admin" && user.role !== "staff")) return null;
  return user;
}

export async function GET() {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const orders = await adminListAllOrders();
  return NextResponse.json({ orders });
}

const patchSchema = z.object({
  orderId: z.string().min(1),
  status: z
    .enum([
      "pending",
      "confirmed",
      "packed",
      "shipped",
      "delivered",
      "cancelled",
      "returned",
    ])
    .optional(),
  trackingNumber: z.string().optional(),
  courier: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update data." }, { status: 400 });
  }
  const order = await adminUpdateOrder(user.id, parsed.data.orderId, {
    status: parsed.data.status,
    trackingNumber: parsed.data.trackingNumber,
    courier: parsed.data.courier,
  });
  return NextResponse.json({ order });
}
