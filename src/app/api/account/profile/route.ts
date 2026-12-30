import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteUserAccount,
  findUserBySessionToken,
  updateUserProfile,
} from "@/lib/db/repository";
import { clearSessionCookie, getRawSessionToken } from "@/lib/security/auth";

const patchSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(25).optional(),
  notifyDrops: z.boolean().optional(),
  notifyOrders: z.boolean().optional(),
  notifyMarketing: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile data." }, { status: 400 });
  }
  const updated = await updateUserProfile(user.id, parsed.data);
  return NextResponse.json({ user: updated });
}

export async function DELETE() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await deleteUserAccount(user.id);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
