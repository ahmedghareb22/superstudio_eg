import { NextResponse } from "next/server";

// TODO: Verify Origin, enforce Upstash rate limit, validate with contactSchema,
// persist lead to Supabase (source of truth), then trigger notifyNewLead() best-effort.
export async function POST(): Promise<NextResponse> {
  return NextResponse.json({ ok: false, error: "Not implemented" }, { status: 501 });
}
