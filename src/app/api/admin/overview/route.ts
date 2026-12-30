import { NextResponse } from "next/server";
import { findUserBySessionToken, getAdminOverview } from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

export async function GET() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const overview = await getAdminOverview();
  return NextResponse.json(overview);
}
