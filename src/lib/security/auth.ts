import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { SafeUser, UserRecord } from "@/lib/types";
import { hashToken, generateToken } from "@/lib/security/password";

export const SESSION_COOKIE_NAME = "kairo_session";
export const GUEST_CART_COOKIE_NAME = "kairo_guest_cart";

const SESSION_DAYS = 14;

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
    emailVerified: user.emailVerified,
    twoFactorEnabled: user.twoFactorEnabled,
    loyaltyPoints: user.loyaltyPoints,
    notifyDrops: user.notifyDrops,
    notifyOrders: user.notifyOrders,
    notifyMarketing: user.notifyMarketing,
    createdAt: user.createdAt,
  };
}

export async function getRawSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getGuestCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(GUEST_CART_COOKIE_NAME)?.value ?? null;
}

function shouldUseSecureCookies(): boolean {
  if (process.env.FORCE_SECURE_COOKIES === "true") return true;
  if (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")) return true;
  if (process.env.VERCEL === "1") return true;
  return false;
}

export function setSessionCookie(
  res: NextResponse,
  rawToken: string,
  rememberMe = true
) {
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: shouldUseSecureCookies(),
    sameSite: "lax",
    path: "/",
    ...(rememberMe
      ? { maxAge: SESSION_DAYS * 24 * 60 * 60 }
      : {}),
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: shouldUseSecureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function setGuestCartCookie(res: NextResponse, token: string) {
  res.cookies.set(GUEST_CART_COOKIE_NAME, token, {
    httpOnly: true,
    secure: shouldUseSecureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

export function createSessionTokens() {
  const rawToken = generateToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();
  return { rawToken, tokenHash, expiresAt };
}

// Simple in-memory sliding-window rate limiter (use Redis/Upstash in multi-instance production)
const buckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= maxRequests) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}
