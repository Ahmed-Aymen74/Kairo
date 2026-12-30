import { NextResponse } from "next/server";
import {
  deleteAllSessionsForUser,
  findUserBySessionToken,
} from "@/lib/db/repository";
import { clearSessionCookie, getRawSessionToken } from "@/lib/security/auth";

export async function POST() {
  const token = await getRawSessionToken();
  const user = await findUserBySessionToken(token);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await deleteAllSessionsForUser(user.id);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
