"use server";

import { headers } from "next/headers";
import { siteConfig } from "@/config/site";
import {
  contactSchema,
  CUSTOM_PACKAGE_SLUG,
  type ContactFormValues,
} from "@/features/contact/schema";
import type { ContactSubmissionResult } from "@/features/contact/types";
import { notifyNewLead } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { maskPhone } from "@/lib/security/sanitize";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const SUCCESS_MESSAGE = "We received your request and will contact you soon.";
const GENERIC_ERROR_MESSAGE =
  "Unable to submit your request right now. Please try again later.";

async function verifySameOrigin(): Promise<boolean> {
  const reqHeaders = await headers();
  const origin = reqHeaders.get("origin");
  if (!origin) {
    return true;
  }

  const forwardedHost = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host");
  try {
    const originHost = new URL(origin).host;
    if (forwardedHost && originHost === forwardedHost) {
      return true;
    }
    const configuredHost = new URL(siteConfig.url).host;
    return originHost === configuredHost;
  } catch {
    return false;
  }
}

async function getClientIp(): Promise<string> {
  const reqHeaders = await headers();
  const forwardedFor = reqHeaders.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return reqHeaders.get("x-real-ip")?.trim() || "unknown";
}

function readRawHoneypot(input: unknown): string {
  if (typeof input === "object" && input !== null && "website" in input) {
    const value = (input as { website?: unknown }).website;
    return typeof value === "string" ? value : "";
  }
  return "";
}

// Order of operations:
// Origin check -> honeypot check -> rate limit by IP -> Zod validation ->
// package allowlist -> 10m duplicate check -> insert lead -> Telegram notification -> return success.
export async function submitContactAction(
  rawInput: ContactFormValues | unknown
): Promise<ContactSubmissionResult> {
  if (!(await verifySameOrigin())) {
    console.warn("Rejected contact submission due to origin mismatch.");
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }

  // 1. Honeypot check (before rate limit or validation)
  if (readRawHoneypot(rawInput).trim().length > 0) {
    console.warn("Rejected contact submission triggered honeypot.");
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }

  // 2. Rate limit by IP
  try {
    const ip = await getClientIp();
    const rate = await checkRateLimit("contact", ip);
    if (!rate.success) {
      console.warn("Contact submission rate limit exceeded.");
      return {
        ok: false,
        message: "Too many requests. Please wait a few minutes and try again.",
      };
    }
  } catch {
    console.error("Rate limit check failed during contact submission.");
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }

  // 3. Zod validation (includes E.164 normalization for Egyptian phones)
  const parsed = contactSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the required fields and try again.",
    };
  }

  const data = parsed.data;

  try {
    const supabase = createSupabaseAdminClient();

    // 4. Verify package_slug against active packages or "custom"
    let resolvedPackageSlug = CUSTOM_PACKAGE_SLUG;
    if (data.package_slug !== CUSTOM_PACKAGE_SLUG) {
      const { data: pkg, error: pkgError } = await supabase
        .from("packages")
        .select("slug")
        .eq("slug", data.package_slug)
        .eq("active", true)
        .maybeSingle();

      if (pkgError) {
        console.error("Failed to verify package allowlist.");
        return { ok: false, message: GENERIC_ERROR_MESSAGE };
      }

      if (!pkg) {
        return {
          ok: false,
          message: "Please select a valid package and try again.",
        };
      }
      resolvedPackageSlug = pkg.slug;
    }

    // 5. Block duplicate (same normalized phone + same package within 10 minutes)
    const windowStartIso = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
    const { data: existingLead, error: duplicateError } = await supabase
      .from("leads")
      .select("id")
      .eq("phone", data.phone)
      .eq("package_slug", resolvedPackageSlug)
      .gte("created_at", windowStartIso)
      .limit(1)
      .maybeSingle();

    if (duplicateError) {
      console.error("Duplicate lead lookup failed.");
      return { ok: false, message: GENERIC_ERROR_MESSAGE };
    }

    if (existingLead) {
      console.info("Blocked duplicate lead submission", {
        phone: maskPhone(data.phone),
        packageSlug: resolvedPackageSlug,
      });
      return {
        ok: false,
        message:
          "A recent request for this package already exists. Please wait a few minutes.",
      };
    }

    // 6. Insert lead in Supabase FIRST (source of truth)
    const { data: insertedLead, error: insertError } = await supabase
      .from("leads")
      .insert({
        name: data.name,
        phone: data.phone,
        contact_method: data.contact_method,
        email: data.email && data.email.length > 0 ? data.email : null,
        business_name:
          data.business_name && data.business_name.length > 0 ? data.business_name : null,
        package_slug: resolvedPackageSlug,
        message: data.message && data.message.length > 0 ? data.message : null,
        status: "new",
        source: "website",
      })
      .select("id, created_at")
      .single();

    if (insertError || !insertedLead) {
      console.error("Failed to persist lead to Supabase.");
      return { ok: false, message: GENERIC_ERROR_MESSAGE };
    }

    // 7. Send notification (best-effort; never fails the request)
    try {
      await notifyNewLead({
        leadId: insertedLead.id,
        name: data.name,
        phone: data.phone,
        contactMethod: data.contact_method,
        email: data.email && data.email.length > 0 ? data.email : null,
        businessName:
          data.business_name && data.business_name.length > 0 ? data.business_name : null,
        packageSlug: resolvedPackageSlug,
        message: data.message && data.message.length > 0 ? data.message : null,
        createdAt: insertedLead.created_at,
      });
    } catch {
      console.error("Best-effort notification failed for lead", {
        leadId: insertedLead.id,
      });
    }

    // 8. Return thank-you state
    return { ok: true, message: SUCCESS_MESSAGE };
  } catch {
    console.error("Unexpected error while submitting contact request.");
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }
}
