"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/session";
import { hasSupabasePublicEnv } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIp, verifySameOrigin } from "@/lib/security/request";
import { maskEmail } from "@/lib/security/sanitize";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.email().trim().max(254),
  password: z.string().min(6).max(200),
});

export interface AdminLoginDebugInfo {
  step: string;
  code: string;
  detail: string;
  hint: string;
  userId?: string;
  timestamp: string;
}

export interface AdminLoginState {
  error: string | null;
  debug?: AdminLoginDebugInfo | null;
}

const GENERIC_LOGIN_ERROR = "بيانات الدخول غير صحيحة.";
const RATE_LIMIT_ERROR = "تم تجاوز عدد المحاولات المسموح بها. انتظر قليلاً وحاول مجدداً.";

const isDiagnosticsEnabled = () => process.env.NODE_ENV !== "production";

function buildDebug(
  info: Omit<AdminLoginDebugInfo, "timestamp">
): AdminLoginDebugInfo | undefined {
  if (!isDiagnosticsEnabled()) {
    return undefined;
  }
  return {
    ...info,
    timestamp: new Date().toISOString(),
  };
}

function diagnoseSupabaseAuthError(message?: string, code?: string): string {
  const normalized = (message ?? "").toLowerCase();
  if (normalized.includes("email not confirmed")) {
    return "الحساب موجود، لكن البريد الإلكتروني غير مُفعّل بعد (Waiting for verification). ادخل Supabase → Authentication → Users، افتح المستخدم واضغط Confirm user، أو أنشئه من جديد مع تفعيل Auto Confirm User.";
  }
  if (normalized.includes("invalid login credentials")) {
    return "البريد الإلكتروني أو كلمة المرور غير مطابقين للحساب المسجل في Supabase → Authentication → Users. تذكّر أن بيانات الدخول تأتي من Authentication → Users وليس من جدول admin_profiles.";
  }
  if (normalized.includes("email logins are disabled")) {
    return "تسجيل الدخول بالبريد الإلكتروني معطّل في مشروع Supabase. فعّله من Authentication → Providers → Email.";
  }
  if (code === "over_request_rate_limit" || normalized.includes("rate limit")) {
    return "تم إرسال محاولات كثيرة لـ Supabase في وقت قصير. انتظر دقيقة وحاول مجدداً.";
  }
  return "تحقق من البريد الإلكتروني وكلمة المرور في Supabase → Authentication → Users وتأكد من تفعيل مزود Email.";
}

export async function signInAdminAction(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  if (!(await verifySameOrigin())) {
    console.warn("Rejected admin login due to origin mismatch.");
    let originDetail = "Origin header mismatch.";
    if (isDiagnosticsEnabled()) {
      const reqHeaders = await headers();
      const origin = reqHeaders.get("origin") ?? "none";
      const host = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host") ?? "none";
      originDetail = `origin=${origin} | host=${host} | APP_URL=${process.env.APP_URL ?? "unset"}`;
    }
    return {
      error: GENERIC_LOGIN_ERROR,
      debug: buildDebug({
        step: "التحقق من مصدر الطلب (Origin Check)",
        code: "ORIGIN_MISMATCH",
        detail: originDetail,
        hint: "السيرفر رفض الطلب لأن رابط الصفحة لا يطابق الـ Host/APP_URL. جرّب فتح الصفحة من رابط المعاينة المباشر.",
      }),
    };
  }

  if (!hasSupabasePublicEnv()) {
    return {
      error: "إعدادات Supabase غير مكتملة بعد. راجع متغيرات البيئة.",
      debug: buildDebug({
        step: "متغيرات البيئة (Supabase Public Env)",
        code: "ENV_MISSING",
        detail: "NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing.",
        hint: "تأكد من ضبط NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY ثم أعد تشغيل السيرفر.",
      }),
    };
  }

  try {
    const ip = await getClientIp();
    const rate = await checkRateLimit("login", ip);
    if (!rate.success) {
      console.warn("Admin login rate limit exceeded.");
      const waitSeconds = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000));
      return {
        error: RATE_LIMIT_ERROR,
        debug: buildDebug({
          step: "حماية المحاولات المتكررة (Rate Limit)",
          code: "RATE_LIMIT_EXCEEDED",
          detail: `Exceeded 5 attempts window. Retry after ~${waitSeconds}s.`,
          hint: `تم إيقاف المحاولات مؤقتاً بعد 5 محاولات خاطئة. انتظر حوالي ${waitSeconds} ثانية ثم حاول مجدداً.`,
        }),
      };
    }
  } catch (err) {
    console.error("Rate limit check failed during admin login.");
    return {
      error: GENERIC_LOGIN_ERROR,
      debug: buildDebug({
        step: "فحص Rate Limit",
        code: "RATE_LIMIT_ERROR",
        detail: err instanceof Error ? err.message : "Rate limit check failed",
        hint: "حدث خطأ أثناء فحص حد المحاولات.",
      }),
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const issueMsg = parsed.error.issues
      .map((i) => `${i.path.join(".") || "field"}: ${i.message}`)
      .join(" | ");
    return {
      error: GENERIC_LOGIN_ERROR,
      debug: buildDebug({
        step: "التحقق من صيغة البريد وكلمة المرور",
        code: "VALIDATION_ERROR",
        detail: issueMsg,
        hint: "تأكد أن البريد الإلكتروني بصيغة صحيحة وأن كلمة المرور 6 أحرف على الأقل.",
      }),
    };
  }

  let signedInUserId: string | null = null;
  let signedInRole: string | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      console.warn("Failed admin sign-in attempt.", {
        email: maskEmail(parsed.data.email),
        reason: error?.message ?? "No user returned",
      });
      return {
        error: GENERIC_LOGIN_ERROR,
        debug: buildDebug({
          step: "مصادقة Supabase Auth (signInWithPassword)",
          code: error?.code ?? String(error?.status ?? "AUTH_FAILED"),
          detail: error?.message ?? "No user returned from Supabase Auth.",
          hint: diagnoseSupabaseAuthError(error?.message, error?.code),
        }),
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("user_id, role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      await supabase.auth.signOut().catch(() => undefined);
      console.warn("Rejected non-admin user from admin login.", {
        userId: data.user.id,
        reason: profileError?.message ?? "Missing admin_profiles row",
      });
      return {
        error: GENERIC_LOGIN_ERROR,
        debug: buildDebug({
          step: "التحقق من صلاحية الأدمن (public.admin_profiles)",
          code: profileError?.code ?? "ADMIN_PROFILE_MISSING",
          userId: data.user.id,
          detail:
            profileError?.message ??
            `Auth succeeded for UID ${data.user.id}, but no matching row was found in public.admin_profiles.`,
          hint: profileError
            ? "تأكد أنك نفذت ملفات التهجير الأربعة (0001 إلى 0004) في Supabase SQL Editor وأن جدول public.admin_profiles موجود."
            : "الإيميل وكلمة المرور صحيحان في Supabase Auth، لكن هذا الـ UID غير مضاف في جدول public.admin_profiles! شغّل كود الـ SQL الظاهر هنا في Supabase SQL Editor.",
        }),
      };
    }

    signedInUserId = data.user.id;
    signedInRole = profile.role;
  } catch (err) {
    console.warn("Unexpected Supabase error during admin sign-in.", {
      reason: err instanceof Error ? err.message : "Unknown error",
    });
    return {
      error: "تعذّر الاتصال بخدمة المصادقة. تأكد من إعدادات Supabase وحاول مجدداً.",
      debug: buildDebug({
        step: "الاتصال بسيرفر Supabase",
        code: "SUPABASE_CONNECTION_ERROR",
        detail: err instanceof Error ? err.message : "Unknown error",
        hint: "تعذّر الوصول إلى Supabase من السيرفر. راجع NEXT_PUBLIC_SUPABASE_URL والاتصال بالشبكة.",
      }),
    };
  }

  console.info("Admin signed in.", { userId: signedInUserId, role: signedInRole });
  redirect("/admin");
}

export async function signOutAction(): Promise<void> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    redirect("/admin");
  }
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // Proceed with redirect even if upstream sign-out fails.
  }
  redirect("/admin/login");
}
