import "server-only";
import { Resend } from "resend";
import { getServerEnv } from "@/lib/env";

// Server-only Resend client for lead notification emails.
export function createResendClient(): Resend {
  const { RESEND_API_KEY } = getServerEnv();
  return new Resend(RESEND_API_KEY);
}
