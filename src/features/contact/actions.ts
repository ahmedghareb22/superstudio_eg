"use server";

import type { ContactSubmissionResult } from "@/features/contact/types";

// TODO: Validate origin, rate-limit via Upstash, validate with contactSchema, insert lead, and notify via Resend.
export async function submitContactAction(): Promise<ContactSubmissionResult> {
  return { ok: false, message: "TODO: Not implemented yet." };
}
