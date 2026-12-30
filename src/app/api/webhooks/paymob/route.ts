import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * Paymob HMAC-SHA512 webhook verification endpoint.
 * Configure PAYMOB_HMAC_SECRET in your environment before going live.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.PAYMOB_HMAC_SECRET;
  const hmacHeader = req.nextUrl.searchParams.get("hmac") ?? "";
  const body = await req.json();

  if (!secret) {
    return NextResponse.json(
      { error: "PAYMOB_HMAC_SECRET not configured." },
      { status: 503 }
    );
  }

  const obj = body?.obj ?? {};
  const concatenated = [
    obj.amount_cents,
    obj.created_at,
    obj.currency,
    obj.error_occured,
    obj.has_parent_transaction,
    obj.id,
    obj.integration_id,
    obj.is_3d_secure,
    obj.is_auth,
    obj.is_capture,
    obj.is_refunded,
    obj.is_standalone_payment,
    obj.is_voided,
    obj.order?.id,
    obj.owner,
    obj.pending,
    obj.source_data?.pan,
    obj.source_data?.sub_type,
    obj.source_data?.type,
    obj.success,
  ].join("");

  const computed = crypto
    .createHmac("sha512", secret)
    .update(concatenated)
    .digest("hex");

  const valid =
    hmacHeader.length === computed.length &&
    crypto.timingSafeEqual(Buffer.from(hmacHeader), Buffer.from(computed));

  if (!valid) {
    return NextResponse.json({ error: "Invalid HMAC signature." }, { status: 401 });
  }

  // TODO: Mark matching Payment & Order status as paid/failed in Prisma transaction.
  return NextResponse.json({ received: true, verified: true });
}
