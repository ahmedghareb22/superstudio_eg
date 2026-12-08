import "server-only";
import { getNotificationEnv } from "@/lib/env";
import { gmailNotificationProvider } from "@/lib/notifications/gmail";
import { telegramNotificationProvider } from "@/lib/notifications/telegram";
import type {
  LeadNotificationPayload,
  NotificationProvider,
  NotificationProviderName,
  NotificationResult,
} from "@/lib/notifications/types";

const PROVIDERS: Record<
  Exclude<NotificationProviderName, "none">,
  NotificationProvider
> = {
  telegram: telegramNotificationProvider,
  gmail: gmailNotificationProvider,
};

// Dispatches lead notifications using the configured pluggable provider.
// Failures are caught and returned cleanly so DB lead persistence remains the source of truth.
export async function notifyNewLead(
  payload: LeadNotificationPayload
): Promise<NotificationResult> {
  const { NOTIFICATION_PROVIDER } = getNotificationEnv();

  if (NOTIFICATION_PROVIDER === "none") {
    return { ok: true, provider: "none", skipped: true };
  }

  const provider = PROVIDERS[NOTIFICATION_PROVIDER];

  try {
    return await provider.send(payload);
  } catch (error) {
    console.error("Lead notification dispatch failed", {
      provider: provider.name,
      leadId: payload.leadId,
      reason: error instanceof Error ? error.message : "Unknown error",
    });

    return {
      ok: false,
      provider: provider.name,
      error: "Notification delivery failed.",
    };
  }
}
