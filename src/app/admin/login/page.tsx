import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AdminLoginForm,
  type AdminLoginEnvDiagnostics,
} from "@/components/admin/AdminLoginForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOptionalAdminSession } from "@/features/auth/session";
import { hasSupabaseAdminEnv, hasSupabasePublicEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function probeAdminDiagnostics(): Promise<AdminLoginEnvDiagnostics> {
  const supabasePublicReady = hasSupabasePublicEnv();
  const serviceRoleReady = hasSupabaseAdminEnv();

  if (!supabasePublicReady || !serviceRoleReady) {
    return {
      supabasePublicReady,
      serviceRoleReady,
      adminTableReachable: false,
      adminCount: null,
      probeError: !serviceRoleReady
        ? "SUPABASE_SERVICE_ROLE_KEY is not configured."
        : null,
    };
  }

  try {
    const admin = createSupabaseAdminClient();
    const { count, error } = await admin
      .from("admin_profiles")
      .select("user_id", { count: "exact" })
      .limit(1);

    if (error) {
      return {
        supabasePublicReady,
        serviceRoleReady,
        adminTableReachable: false,
        adminCount: null,
        probeError:
          error.message ||
          error.details ||
          error.code ||
          "Failed to query admin_profiles",
      };
    }

    return {
      supabasePublicReady,
      serviceRoleReady,
      adminTableReachable: true,
      adminCount: count ?? 0,
      probeError: null,
    };
  } catch (err) {
    return {
      supabasePublicReady,
      serviceRoleReady,
      adminTableReachable: false,
      adminCount: null,
      probeError: err instanceof Error ? err.message : "Failed to query admin_profiles",
    };
  }
}

export default async function AdminLoginPage() {
  const existingAdmin = await getOptionalAdminSession();
  if (existingAdmin) {
    redirect("/admin");
  }

  const supabaseReady = hasSupabasePublicEnv();
  const diagnosticsEnabled =
    process.env.NODE_ENV !== "production" && process.env.VERCEL_ENV !== "production";

  const envDiagnostics = diagnosticsEnabled ? await probeAdminDiagnostics() : undefined;

  return (
    <main className="bg-bg text-text flex min-h-dvh items-center justify-center p-4 sm:p-6">
      <div
        className={cn(
          "w-full space-y-6",
          diagnosticsEnabled && supabaseReady ? "max-w-5xl" : "max-w-md"
        )}
      >
        <div className="space-y-2 text-center">
          <p className="tech-label">SUPER STUDIO EG</p>
          <h1 className="text-h2 font-bold">دخول لوحة الإدارة</h1>
          <p className="text-small text-text-muted">
            مخصصة لإدارة الباقات والخدمات ونصوص الموقع والطلبات.
          </p>
        </div>

        {!supabaseReady ? (
          diagnosticsEnabled ? (
            <Card>
              <CardHeader>
                <CardTitle>مطلوب إعداد Supabase أولاً</CardTitle>
                <CardDescription>
                  متغيرات الاتصال بقاعدة البيانات غير مضبوطة حالياً في بيئة التشغيل.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-small text-text-muted space-y-4">
                <p>
                  الموقع العام يعمل الآن بالبيانات الافتراضية. لتفعيل لوحة الإدارة وحفظ
                  التعديلات، أضف المتغيرات التالية:
                </p>
                <ul
                  className="border-border bg-bg space-y-1.5 rounded-(--radius-md) border p-3 font-mono text-xs"
                  dir="ltr"
                >
                  <li>NEXT_PUBLIC_SUPABASE_URL</li>
                  <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
                  <li>SUPABASE_SERVICE_ROLE_KEY</li>
                </ul>
                <p>
                  بعد ذلك نفّذ ملفات التهجير في <span dir="ltr">supabase/migrations/</span>{" "}
                  ثم <span dir="ltr">supabase/seed.sql</span> وأضف حساب المدير في{" "}
                  <span dir="ltr">admin_profiles</span>.
                </p>
                <Link
                  href="/"
                  prefetch={false}
                  className="text-text underline underline-offset-4"
                >
                  العودة للصفحة الرئيسية
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>تسجيل الدخول غير متاح</CardTitle>
                <CardDescription>
                  لوحة الإدارة غير متاحة حالياً. يرجى المحاولة لاحقاً.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href="/"
                  prefetch={false}
                  className="text-small text-text underline underline-offset-4"
                >
                  العودة للصفحة الرئيسية
                </Link>
              </CardContent>
            </Card>
          )
        ) : (
          <AdminLoginForm
            diagnosticsEnabled={diagnosticsEnabled}
            envDiagnostics={envDiagnostics}
          />
        )}
      </div>
    </main>
  );
}
