"use client";

import Link from "next/link";
import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <body className="bg-bg text-text flex min-h-dvh items-center justify-center p-4 antialiased">
        <div className="border-border bg-surface-1 w-full max-w-md space-y-5 rounded-(--radius-lg) border p-6">
          <div className="space-y-2">
            <p className="tech-label">SUPER STUDIO EG</p>
            <h1 className="text-h3 font-bold">حدث خطأ غير متوقع في الخادم</h1>
            <p className="text-small text-text-muted">
              تعذّر عرض هذه الصفحة حالياً. يمكنك إعادة المحاولة أو الانتقال إلى صفحة تسجيل
              الدخول.
            </p>
          </div>

          {error.digest ? (
            <p
              dir="ltr"
              className="border-border bg-bg text-text-muted rounded-(--radius-sm) border px-3 py-2 font-mono text-xs"
            >
              Ref: {error.digest}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="bg-text text-bg hover:bg-primary-hover inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors"
            >
              إعادة المحاولة
            </button>
            <Link
              href="/admin/login"
              prefetch={false}
              className="border-border-strong bg-surface-2 text-text hover:bg-surface-3 inline-flex h-11 items-center justify-center rounded-full border px-5 text-sm font-medium transition-colors"
            >
              صفحة تسجيل الدخول
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
