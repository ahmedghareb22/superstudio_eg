"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdminErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminErrorPage({ error, reset }: AdminErrorPageProps) {
  return (
    <main className="bg-bg text-text flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>تعذّر تحميل لوحة الإدارة</CardTitle>
          <CardDescription>
            حدث خطأ غير متوقع أثناء تحميل الصفحة. تأكد من ضبط متغيرات Supabase في بيئة
            التشغيل ثم حاول مجدداً.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error.digest ? (
            <p
              dir="ltr"
              className="border-border bg-bg text-text-muted rounded-(--radius-sm) border px-3 py-2 font-mono text-xs"
            >
              Ref: {error.digest}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={reset}>
              إعادة المحاولة
            </Button>
            <Link
              href="/admin/login"
              prefetch={false}
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              صفحة تسجيل الدخول
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
