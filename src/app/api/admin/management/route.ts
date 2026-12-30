import { NextRequest, NextResponse } from "next/server";
import {
  adminAddBanner,
  adminCreateCoupon,
  adminGetManagementData,
  adminListCoupons,
  adminModerateReview,
  adminToggleBanner,
  adminToggleCoupon,
  adminUpdateShippingZone,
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
  const [mgmt, coupons] = await Promise.all([
    adminGetManagementData(),
    adminListCoupons(),
  ]);
  return NextResponse.json({ ...mgmt, coupons });
}

export async function POST(req: NextRequest) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();

  if (body.action === "createCoupon") {
    const coupon = await adminCreateCoupon(user.id, {
      code: body.code,
      type: body.type,
      value: Number(body.value),
      minOrder: Number(body.minOrder ?? 0),
      usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
      startsAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      active: true,
    });
    return NextResponse.json({ coupon }, { status: 201 });
  }

  if (body.action === "toggleCoupon") {
    const coupon = await adminToggleCoupon(user.id, body.couponId);
    return NextResponse.json({ coupon });
  }

  if (body.action === "moderateReview") {
    const review = await adminModerateReview(
      user.id,
      body.reviewId,
      Boolean(body.approved)
    );
    return NextResponse.json({ review });
  }

  if (body.action === "updateZone") {
    const zone = await adminUpdateShippingZone(
      user.id,
      body.zoneId,
      Number(body.fee),
      String(body.estimatedDays)
    );
    return NextResponse.json({ zone });
  }

  if (body.action === "addBanner") {
    const banner = await adminAddBanner(
      user.id,
      String(body.textEn),
      String(body.textAr),
      body.href ? String(body.href) : "/shop"
    );
    return NextResponse.json({ banner }, { status: 201 });
  }

  if (body.action === "toggleBanner") {
    const banner = await adminToggleBanner(user.id, body.bannerId);
    return NextResponse.json({ banner });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
