import type { ContactMethod } from "@/types/database";

export type NotificationProviderName = "telegram" | "gmail" | "none";

export interface LeadNotificationPayload {
  leadId: string;
  name: string;
  phone: string;
  contactMethod: ContactMethod;
  email?: string | null;
  businessName?: string | null;
  packageSlug: string;
  message?: string | null;
  createdAt: string;
}

export interface NotificationResult {
  ok: boolean;
  provider: NotificationProviderName;
  skipped?: boolean;
  error?: string;
}

export interface NotificationProvider {
  readonly name: NotificationProviderName;
  send(payload: LeadNotificationPayload): Promise<NotificationResult>;
}
