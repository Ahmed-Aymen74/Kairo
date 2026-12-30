import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSession,
  createUser,
  mergeGuestCartIntoUser,
} from "@/lib/db/repository";
import { hashPassword } from "@/lib/security/password";
import {
  checkRateLimit,
  createSessionTokens,
  getGuestCartToken,
  setSessionCookie,
} from "@/lib/security/auth";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20).optional(),
  password: z.string().min(8).max(128),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`register:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration details. Password must be 8+ characters." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash,
      role: "customer",
    });

    const { rawToken, tokenHash, expiresAt } = createSessionTokens();
    await createSession({
      userId: user.id,
      tokenHash,
      device: req.headers.get("user-agent") ?? "Web Browser",
      expiresAt,
    });

    const guestToken = await getGuestCartToken();
    if (guestToken) {
      await mergeGuestCartIntoUser(guestToken, user.id);
    }

    const res = NextResponse.json({ user }, { status: 201 });
    setSessionCookie(res, rawToken, true);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Registration failed.";
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}
