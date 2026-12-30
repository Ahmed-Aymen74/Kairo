import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addUserAddress,
  deleteUserAddress,
  findUserBySessionToken,
  listUserAddresses,
} from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

const createSchema = z.object({
  label: z.string().max(40).optional(),
  governorate: z.string().min(2),
  city: z.string().min(2),
  street: z.string().min(3),
  building: z.string().min(1),
  phone: z.string().min(8),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const addresses = await listUserAddresses(user.id);
  return NextResponse.json({ addresses });
}

export async function POST(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid address fields." }, { status: 400 });
  }
  const address = await addUserAddress(user.id, parsed.data);
  return NextResponse.json({ address }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await deleteUserAddress(user.id, id);
  return NextResponse.json({ ok: true });
}
