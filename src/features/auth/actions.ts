"use server";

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

export interface AdminLoginState {
  error: string | null;
}

const GENERIC_LOGIN_ERROR = "بيانات الدخول غير صحيحة.";
const RATE_LIMIT_ERROR = "تم تجاوز عدد المحاولات المسموح بها. انتظر قليلاً وحاول مجدداً.";

export async function signInAdminAction(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  if (!(await verifySameOrigin())) {
    console.warn("Rejected admin login due to origin mismatch.");
    return { error: GENERIC_LOGIN_ERROR };
  }

  if (!hasSupabasePublicEnv()) {
    return {
      error: "إعدادات Supabase غير مكتملة بعد. راجع متغيرات البيئة.",
    };
  }

  try {
    const ip = await getClientIp();
    const rate = await checkRateLimit("login", ip);
    if (!rate.success) {
      console.warn("Admin login rate limit exceeded.");
      return { error: RATE_LIMIT_ERROR };
    }
  } catch {
    console.error("Rate limit check failed during admin login.");
    return { error: GENERIC_LOGIN_ERROR };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: GENERIC_LOGIN_ERROR };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    console.warn("Failed admin sign-in attempt.", {
      email: maskEmail(parsed.data.email),
    });
    return { error: GENERIC_LOGIN_ERROR };
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("user_id, role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    console.warn("Rejected non-admin user from admin login.", {
      userId: data.user.id,
    });
    return { error: GENERIC_LOGIN_ERROR };
  }

  console.info("Admin signed in.", { userId: data.user.id, role: profile.role });
  redirect("/admin");
}

export async function signOutAction(): Promise<void> {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
