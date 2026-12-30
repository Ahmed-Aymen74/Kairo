import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSession,
  deleteSessionByToken,
  findUserByEmail,
  findUserBySessionToken,
  mergeGuestCartIntoUser,
} from "@/lib/db/repository";
import { verifyPassword } from "@/lib/security/password";
import {
  checkRateLimit,
  clearSessionCookie,
  createSessionTokens,
  getGuestCartToken,
  getRawSessionToken,
  setSessionCookie,
  toSafeUser,
} from "@/lib/security/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional().default(true),
});

export async function GET() {
  const token = await getRawSessionToken();
  const user = await findUserBySessionToken(token);
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and password." },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(parsed.data.email);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { rawToken, tokenHash, expiresAt } = createSessionTokens();
    await createSession({
      userId: user.id,
      tokenHash,
      device: req.headers.get("user-agent") ?? "Web Browser",
      expiresAt,
    });

    // Merge guest cart into account
    const guestToken = await getGuestCartToken();
    if (guestToken) {
      await mergeGuestCartIntoUser(guestToken, user.id);
    }

    const res = NextResponse.json({ user: toSafeUser(user) });
    setSessionCookie(res, rawToken, parsed.data.rememberMe);
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const token = await getRawSessionToken();
  await deleteSessionByToken(token);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
