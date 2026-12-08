import "server-only";
import { siteConfig } from "@/config/site";
import { getNotificationEnv } from "@/lib/env";
import type {
  LeadNotificationPayload,
  NotificationProvider,
  NotificationResult,
} from "@/lib/notifications/types";
import { escapeHtml, stripNewlines } from "@/lib/security/sanitize";
import type { ContactMethod } from "@/types/database";

const MAX_MESSAGE_PREVIEW_LENGTH = 300;

const CONTACT_METHOD_LABELS: Record<ContactMethod, string> = {
  whatsapp: "WhatsApp",
  call: "Call",
  email: "Email",
};

function truncateText(input: string, maxLength: number): string {
  const normalized = input.trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength - 3)}...`;
}

function formatTelegramMessage(payload: LeadNotificationPayload): string {
  const shortId = escapeHtml(payload.leadId.slice(0, 8));
  const adminLeadUrl = `${siteConfig.url}/admin/leads?id=${encodeURIComponent(payload.leadId)}`;
  const prefers = CONTACT_METHOD_LABELS[payload.contactMethod];
  const messagePreview = payload.message
    ? truncateText(payload.message, MAX_MESSAGE_PREVIEW_LENGTH)
    : "-";

  const lines = [
    `<b>New request #${shortId}</b>`,
    `<b>Name:</b> ${escapeHtml(stripNewlines(payload.name))}`,
    `<b>Phone:</b> ${escapeHtml(stripNewlines(payload.phone))}`,
    `<b>Prefers:</b> ${escapeHtml(prefers)}`,
    payload.email ? `<b>Email:</b> ${escapeHtml(stripNewlines(payload.email))}` : null,
    `<b>Package:</b> ${escapeHtml(stripNewlines(payload.packageSlug))}`,
    `<b>Business:</b> ${escapeHtml(stripNewlines(payload.businessName || "-"))}`,
    `<b>Message:</b> ${escapeHtml(messagePreview)}`,
    `<a href="${escapeHtml(adminLeadUrl)}">View lead in /admin/leads</a>`,
  ].filter((line): line is string => line !== null);

  return lines.join("\n");
}

// Default free-tier notification provider using Telegram Bot API.
export const telegramNotificationProvider: NotificationProvider = {
  name: "telegram",
  async send(payload: LeadNotificationPayload): Promise<NotificationResult> {
    const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = getNotificationEnv();
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      return {
        ok: false,
        provider: "telegram",
        skipped: true,
        error: "Telegram credentials are not configured.",
      };
    }

    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: formatTelegramMessage(payload),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    if (!response.ok) {
      return {
        ok: false,
        provider: "telegram",
        error: `Telegram API returned status ${response.status}.`,
      };
    }

    return { ok: true, provider: "telegram" };
  },
};
