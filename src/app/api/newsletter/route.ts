import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { subscribeNewsletter } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const parsed = z.object({ email: z.string().email() }).safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  const sub = await subscribeNewsletter(parsed.data.email);
  return NextResponse.json({ subscriber: sub }, { status: 201 });
}
