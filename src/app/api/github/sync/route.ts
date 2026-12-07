import { NextResponse } from "next/server";

// TODO: Protect with requireAdmin() or constant-time CRON_SECRET comparison, then sync visible GitHub repos.
export async function POST(): Promise<NextResponse> {
  return NextResponse.json({ ok: false, error: "Not implemented" }, { status: 501 });
}
