import "server-only";
import nodemailer from "nodemailer";
import { getNotificationEnv } from "@/lib/env";
import type {
  LeadNotificationPayload,
  NotificationProvider,
  NotificationResult,
} from "@/lib/notifications/types";
import { escapeHtml, stripNewlines } from "@/lib/security/sanitize";

function buildEmailHtml(payload: LeadNotificationPayload): string {
  const rows = [
    `<p><strong>Name:</strong> ${escapeHtml(stripNewlines(payload.name))}</p>`,
    `<p><strong>Phone:</strong> ${escapeHtml(stripNewlines(payload.phone))}</p>`,
    `<p><strong>Prefers:</strong> ${escapeHtml(payload.contactMethod)}</p>`,
    payload.email
      ? `<p><strong>Email:</strong> ${escapeHtml(stripNewlines(payload.email))}</p>`
      : null,
    `<p><strong>Package:</strong> ${escapeHtml(stripNewlines(payload.packageSlug))}</p>`,
    payload.businessName
      ? `<p><strong>Business:</strong> ${escapeHtml(stripNewlines(payload.businessName))}</p>`
      : null,
    payload.message
      ? `<p><strong>Message:</strong><br/>${escapeHtml(payload.message).replace(/\n/g, "<br/>")}</p>`
      : null,
  ].filter((row): row is string => row !== null);

  return rows.join("\n");
}

// Optional free-tier Gmail SMTP notification provider using App Passwords.
export const gmailNotificationProvider: NotificationProvider = {
  name: "gmail",
  async send(payload: LeadNotificationPayload): Promise<NotificationResult> {
    const { GMAIL_USER, GMAIL_APP_PASSWORD, NOTIFICATION_TO_EMAIL } =
      getNotificationEnv();
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !NOTIFICATION_TO_EMAIL) {
      return {
        ok: false,
        provider: "gmail",
        skipped: true,
        error: "Gmail SMTP credentials are not configured.",
      };
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });

    const safeName = stripNewlines(payload.name);
    await transporter.sendMail({
      from: GMAIL_USER,
      to: NOTIFICATION_TO_EMAIL,
      subject: `New Request: ${safeName}`,
      html: buildEmailHtml(payload),
    });

    return { ok: true, provider: "gmail" };
  },
};
