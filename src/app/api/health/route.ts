import { NextResponse } from "next/server";

// Health check endpoint; returns only { ok: true } per SECURITY.md.
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ ok: true }, { status: 200 });
}
