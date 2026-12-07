import { NextResponse } from "next/server";

// TODO: Verify Origin, enforce Upstash rate limit, validate with contactSchema, persist lead, and send notification email.
export async function POST(): Promise<NextResponse> {
  return NextResponse.json({ ok: false, error: "Not implemented" }, { status: 501 });
}
