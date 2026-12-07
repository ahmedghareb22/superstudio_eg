// Type definitions for the contact feature.
export type { ContactFormInput } from "@/features/contact/schema";

export interface ContactSubmissionResult {
  ok: boolean;
  message: string;
}
