// Type definitions for the contact / order-lead flow.
export type { ContactFormInput, ContactFormValues } from "@/features/contact/schema";
export type { ContactMethod } from "@/types/database";

export type ContactFieldErrorKey =
  "name" | "phone" | "email" | "package_slug" | "message";

export interface ContactSubmissionResult {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<ContactFieldErrorKey, string>>;
}
