// Type definitions for the contact / order-lead flow.
export type { ContactFormInput, ContactFormValues } from "@/features/contact/schema";
export type { ContactMethod } from "@/types/database";

export interface ContactSubmissionResult {
  ok: boolean;
  message: string;
}
