"use client";

import { AlertTriangle, CheckCircle2, Eye, EyeOff, Terminal } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAdminAction, type AdminLoginState } from "@/features/auth/actions";

export interface AdminLoginEnvDiagnostics {
  supabasePublicReady: boolean;
  serviceRoleReady: boolean;
  adminTableReachable: boolean;
  adminCount: number | null;
  probeError: string | null;
}

export interface AdminLoginFormProps {
  diagnosticsEnabled?: boolean;
  envDiagnostics?: AdminLoginEnvDiagnostics;
}

const initialState: AdminLoginState = { error: null, debug: null };
const LOGIN_ATTEMPT_KEY = "superstudio_admin_login_attempt";

export function AdminLoginForm({
  diagnosticsEnabled = false,
  envDiagnostics,
}: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(signInAdminAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [cookieBounceDetected, setCookieBounceDetected] = useState(false);

  useEffect(() => {
    if (!diagnosticsEnabled) return;
    if (state.error) {
      window.sessionStorage.removeItem(LOGIN_ATTEMPT_KEY);
      return;
    }

    const rawAttempt = window.sessionStorage.getItem(LOGIN_ATTEMPT_KEY);
    if (!rawAttempt) return;
    window.sessionStorage.removeItem(LOGIN_ATTEMPT_KEY);

    const attemptedAt = Number(rawAttempt);
    if (Number.isFinite(attemptedAt) && Date.now() - attemptedAt < 15_000) {
      const frame = window.requestAnimationFrame(() => {
        setCookieBounceDetected(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [diagnosticsEnabled, state.error]);

  const handleFormSubmit = () => {
    setCookieBounceDetected(false);
    if (diagnosticsEnabled) {
      window.sessionStorage.setItem(LOGIN_ATTEMPT_KEY, String(Date.now()));
    }
  };

  const formElement = (
    <form action={formAction} onSubmit={handleFormSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="admin-email">البريد الإلكتروني</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          placeholder="admin@superstudioeg.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="admin-password">كلمة المرور</Label>
        <div className="relative" dir="ltr">
          <Input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            dir="ltr"
            placeholder="••••••••"
            className="pe-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            aria-pressed={showPassword}
            className="text-text-muted hover:text-text focus-visible:ring-accent-blue absolute inset-y-0 end-0 flex w-11 cursor-pointer items-center justify-center rounded-e-(--radius-md) transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="border-error/40 bg-error/10 text-small text-error rounded-(--radius-sm) border px-4 py-3"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "جاري تسجيل الدخول..." : "دخول لوحة التحكم"}
      </Button>
    </form>
  );

  if (!diagnosticsEnabled) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>تسجيل الدخول</CardTitle>
          <CardDescription>
            {envDiagnostics?.serviceRoleReady === false
              ? "تنبيه: SUPABASE_SERVICE_ROLE_KEY غير مضبوط بعد لبعض العمليات."
              : "أدخل البريد الإلكتروني وكلمة المرور المسجلين في Supabase Auth."}
          </CardDescription>
        </CardHeader>
        <CardContent>{formElement}</CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
      <Card>
        <CardHeader>
          <CardTitle>تسجيل الدخول</CardTitle>
          <CardDescription>
            {envDiagnostics?.serviceRoleReady === false
              ? "تنبيه: SUPABASE_SERVICE_ROLE_KEY غير مضبوط بعد لبعض العمليات."
              : "أدخل البريد الإلكتروني وكلمة المرور المسجلين في Supabase Auth."}
          </CardDescription>
        </CardHeader>
        <CardContent>{formElement}</CardContent>
      </Card>

      <Card className="border-border-strong bg-surface-1/90">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Terminal className="text-accent-blue size-4 shrink-0" aria-hidden="true" />
              <span>تشخيص الأخطاء المباشر</span>
            </CardTitle>
            <span className="tech-label text-xs">للمعاينة فقط</span>
          </div>
          <CardDescription>
            يوضح هنا السبب الدقيق لأي خطأ أثناء محاولة الدخول وحالة الاتصال بـ Supabase.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {envDiagnostics ? (
            <div className="border-border bg-bg space-y-2 rounded-(--radius-sm) border p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-muted">مفاتيح Supabase العامة</span>
                <span
                  className={
                    envDiagnostics.supabasePublicReady
                      ? "text-success inline-flex items-center gap-1 font-medium"
                      : "text-error inline-flex items-center gap-1 font-medium"
                  }
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {envDiagnostics.supabasePublicReady ? "مضبوطة" : "ناقصة"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-text-muted">مفتاح Service Role</span>
                <span
                  className={
                    envDiagnostics.serviceRoleReady
                      ? "text-success font-medium"
                      : "text-error font-medium"
                  }
                >
                  {envDiagnostics.serviceRoleReady ? "مضبوط" : "غير مضبوط"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-text-muted">جدول public.admin_profiles</span>
                <span
                  className={
                    envDiagnostics.adminTableReachable &&
                    (envDiagnostics.adminCount ?? 0) > 0
                      ? "text-success font-medium"
                      : "text-error font-medium"
                  }
                >
                  {envDiagnostics.adminTableReachable
                    ? `متصل (${envDiagnostics.adminCount ?? 0} أدمن مسجل)`
                    : "غير متصل"}
                </span>
              </div>

              {envDiagnostics.probeError ? (
                <p
                  dir="ltr"
                  className="text-error border-error/30 bg-error/10 mt-2 rounded px-2.5 py-2 font-mono text-[11px] break-words"
                >
                  {envDiagnostics.probeError}
                </p>
              ) : null}

              {envDiagnostics.adminTableReachable && envDiagnostics.adminCount === 0 ? (
                <p className="text-error border-error/30 bg-error/10 mt-2 rounded border px-2.5 py-2 leading-relaxed">
                  تنبيه مهم: جدول <span dir="ltr">admin_profiles</span> موجود لكنه فارغ (0
                  صفوف). لن يتمكن أي حساب من الدخول قبل إضافة الـ{" "}
                  <span dir="ltr">user_id</span> فيه.
                </p>
              ) : null}
            </div>
          ) : null}

          {cookieBounceDetected && !state.debug ? (
            <div
              role="status"
              className="border-error/40 bg-error/10 space-y-2 rounded-(--radius-sm) border p-4 text-xs leading-relaxed"
            >
              <div className="text-error flex items-center gap-2 font-bold">
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                <span>تم التحقق من الحساب، لكن المتصفح رفض حفظ كوكي الجلسة</span>
              </div>
              <p className="text-text">
                السيرفر سجّل دخولك وحوّلك إلى <span dir="ltr">/admin</span>، لكن المتصفح
                أوقف الكوكيز داخل نافذة المعاينة (iframe) فرجعك لصفحة الدخول.
              </p>
              <p className="text-text-muted">
                الحل الفوري: افتح صفحة{" "}
                <a
                  href="/admin/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text font-semibold underline underline-offset-4"
                  dir="ltr"
                >
                  /admin/login
                </a>{" "}
                في Tab جديدة خارج نافذة المعاينة وسجّل الدخول منها.
              </p>
            </div>
          ) : null}

          {state.debug ? (
            <div
              role="status"
              className="border-error/40 bg-error/10 space-y-3 rounded-(--radius-sm) border p-4 text-xs leading-relaxed"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-error flex items-center gap-2 font-bold">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  <span>{state.debug.step}</span>
                </div>
                <span
                  dir="ltr"
                  className="bg-bg border-border text-text-muted rounded border px-2 py-0.5 font-mono text-[11px]"
                >
                  {state.debug.code}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-text-muted font-medium">الرسالة الفعلية من السيرفر:</p>
                <p
                  dir="ltr"
                  className="bg-bg border-border text-text rounded border px-3 py-2 font-mono text-[11px] break-words"
                >
                  {state.debug.detail}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-text-muted font-medium">السبب والحل:</p>
                <p className="text-text">{state.debug.hint}</p>
              </div>

              {state.debug.userId ? (
                <div className="space-y-1.5">
                  <p className="text-text-muted font-medium">
                    كود SQL جاهز لإضافة هذا الحساب في جدول الأدمن:
                  </p>
                  <pre
                    dir="ltr"
                    className="bg-bg border-border text-text overflow-x-auto rounded border p-3 font-mono text-[11px] select-all"
                  >
                    {`INSERT INTO public.admin_profiles (user_id, role)\nVALUES ('${state.debug.userId}', 'super_admin')\nON CONFLICT (user_id) DO UPDATE SET role = 'super_admin';`}
                  </pre>
                </div>
              ) : null}
            </div>
          ) : !cookieBounceDetected ? (
            <div className="border-border bg-bg/60 text-text-muted rounded-(--radius-sm) border border-dashed p-4 text-xs leading-relaxed">
              عند الضغط على زر تسجيل الدخول، سيظهر هنا تلقائياً رقم الخطوة، كود الخطأ
              الحقيقي من Supabase، والحل المباشر لو فشل الدخول.
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
