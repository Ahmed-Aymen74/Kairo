import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createReturnRequest,
  findUserBySessionToken,
} from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

const schema = z.object({
  orderItemId: z.string().min(1),
  orderNumber: z.string().min(1),
  reason: z.string().min(4).max(400),
});

export async function POST(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid return reason." },
        { status: 400 }
      );
    }
    const ret = await createReturnRequest({
      orderItemId: parsed.data.orderItemId,
      orderNumber: parsed.data.orderNumber,
      userId: user.id,
      reason: parsed.data.reason,
    });
    return NextResponse.json({ returnRequest: ret }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Could not submit return request.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
