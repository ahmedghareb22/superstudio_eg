import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOptionalAdminSession } from "@/features/auth/session";
import { hasSupabaseAdminEnv, hasSupabasePublicEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const existingAdmin = await getOptionalAdminSession();
  if (existingAdmin) {
    redirect("/admin");
  }

  const supabaseReady = hasSupabasePublicEnv();
  const serviceRoleReady = hasSupabaseAdminEnv();

  return (
    <main className="bg-bg text-text flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <p className="tech-label">SUPER STUDIO EG</p>
          <h1 className="text-h2 font-bold">دخول لوحة الإدارة</h1>
          <p className="text-small text-text-muted">
            مخصصة لإدارة الباقات والخدمات ونصوص الموقع والطلبات.
          </p>
        </div>

        {!supabaseReady ? (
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
              <Link href="/" className="text-text underline underline-offset-4">
                العودة للصفحة الرئيسية
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>تسجيل الدخول</CardTitle>
              <CardDescription>
                {serviceRoleReady
                  ? "أدخل البريد الإلكتروني وكلمة المرور المسجلين في Supabase Auth."
                  : "تنبيه: SUPABASE_SERVICE_ROLE_KEY غير مضبوط بعد لبعض العمليات."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminLoginForm />
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
