"use server";

import { headers } from "next/headers";
import { siteConfig } from "@/config/site";
import {
  contactSchema,
  CUSTOM_PACKAGE_SLUG,
  type ContactFormValues,
} from "@/features/contact/schema";
import type {
  ContactFieldErrorKey,
  ContactSubmissionResult,
} from "@/features/contact/types";
import type { AppLocale } from "@/lib/i18n/routing";
import { hasSupabaseAdminEnv } from "@/lib/env";
import { notifyNewLead } from "@/lib/notifications";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { maskPhone } from "@/lib/security/sanitize";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const COPY = {
  ar: {
    success: "شكراً لتواصلك معانا! استلمنا طلبك وهنرجع لك قريباً.",
    genericError: "تعذر إرسال طلبك حالياً. يرجى المحاولة مرة أخرى لاحقاً.",
    rateLimited: "تم إرسال طلبات كثيرة خلال وقت قصير. يرجى الانتظار والمحاولة لاحقاً.",
    validationSummary: "يرجى مراجعة الحقول المطلوبة والمحاولة مرة أخرى.",
    invalidPackage: "يرجى اختيار باقة صالحة والمحاولة مرة أخرى.",
    duplicate: "تم استلام طلب مشابه لنفس الرقم والباقة مؤخراً. يرجى الانتظار بضع دقائق.",
    fieldErrors: {
      name: "اكتب اسمك الكامل (من حرفين على الأقل).",
      phone: "أدخل رقم موبايل مصري صحيح (مثل 01012345678 أو +201012345678).",
      email: "أدخل بريداً إلكترونياً صحيحاً عند اختيار التواصل بالبريد.",
      package_slug: "اختر باقة صالحة من القائمة.",
      message: "الرسالة طويلة جداً (الحد الأقصى 1000 حرف).",
    },
  },
  en: {
    success: "We received your request and will contact you soon.",
    genericError: "Unable to submit your request right now. Please try again later.",
    rateLimited: "Too many requests. Please wait a few minutes and try again.",
    validationSummary: "Please check the highlighted fields and try again.",
    invalidPackage: "Please select a valid package and try again.",
    duplicate:
      "A recent request for this package already exists. Please wait a few minutes.",
    fieldErrors: {
      name: "Please enter your name (at least 2 characters).",
      phone: "Please enter a valid Egyptian mobile number (01XXXXXXXXX or +20...).",
      email: "Please enter a valid email address when email contact is chosen.",
      package_slug: "Please select a valid package.",
      message: "Message is too long (maximum 1000 characters).",
    },
  },
} as const;

function readLocale(input: unknown): AppLocale {
  if (
    typeof input === "object" &&
    input !== null &&
    "locale" in input &&
    (input as { locale?: unknown }).locale === "en"
  ) {
    return "en";
  }
  return "ar";
}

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

const TRACKED_ERROR_FIELDS = new Set<ContactFieldErrorKey>([
  "name",
  "phone",
  "email",
  "package_slug",
  "message",
]);

// Order of operations:
// Origin check -> honeypot check -> rate limit by IP -> Zod validation ->
// package allowlist -> 10m duplicate check -> insert lead -> Telegram notification -> return success.
export async function submitContactAction(
  rawInput: ContactFormValues | unknown
): Promise<ContactSubmissionResult> {
  const locale = readLocale(rawInput);
  const copy = COPY[locale];

  if (!(await verifySameOrigin())) {
    console.warn("Rejected contact submission due to origin mismatch.");
    return { ok: false, message: copy.genericError };
  }

  // 1. Honeypot check (before rate limit or validation)
  if (readRawHoneypot(rawInput).trim().length > 0) {
    console.warn("Rejected contact submission triggered honeypot.");
    return { ok: false, message: copy.genericError };
  }

  // 2. Rate limit by IP
  try {
    const ip = await getClientIp();
    const rate = await checkRateLimit("contact", ip);
    if (!rate.success) {
      console.warn("Contact submission rate limit exceeded.");
      return {
        ok: false,
        message: copy.rateLimited,
      };
    }
  } catch {
    console.error("Rate limit check failed during contact submission.");
    return { ok: false, message: copy.genericError };
  }

  // 3. Zod validation (includes E.164 normalization for Egyptian phones)
  const parsed = contactSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<ContactFieldErrorKey, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        typeof key === "string" &&
        TRACKED_ERROR_FIELDS.has(key as ContactFieldErrorKey)
      ) {
        const typedKey = key as ContactFieldErrorKey;
        if (!fieldErrors[typedKey]) {
          fieldErrors[typedKey] = copy.fieldErrors[typedKey];
        }
      }
    }
    return {
      ok: false,
      message: copy.validationSummary,
      fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    if (!hasSupabaseAdminEnv()) {
      console.warn("Contact submission unavailable: Supabase admin env not configured.");
      return { ok: false, message: copy.genericError };
    }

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
        return { ok: false, message: copy.genericError };
      }

      if (!pkg) {
        return {
          ok: false,
          message: copy.invalidPackage,
          fieldErrors: { package_slug: copy.fieldErrors.package_slug },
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
      return { ok: false, message: copy.genericError };
    }

    if (existingLead) {
      console.info("Blocked duplicate lead submission", {
        phone: maskPhone(data.phone),
        packageSlug: resolvedPackageSlug,
      });
      return {
        ok: false,
        message: copy.duplicate,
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
        locale: data.locale,
        status: "new",
        source: "website",
      })
      .select("id, created_at")
      .single();

    if (insertError || !insertedLead) {
      console.error("Failed to persist lead to Supabase.");
      return { ok: false, message: copy.genericError };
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
    return { ok: true, message: copy.success };
  } catch {
    console.error("Unexpected error while submitting contact request.");
    return { ok: false, message: copy.genericError };
  }
}
