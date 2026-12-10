import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import "./globals.css";

const display = Inter({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export default function RootNotFoundPage() {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`dark ${display.variable} ${arabicFont.variable}`}
    >
      <body className="bg-bg text-text flex min-h-dvh items-center justify-center p-4 antialiased">
        <div aria-hidden="true" className="ink-grain" />
        <main className="border-border bg-surface-1 w-full max-w-xl rounded-(--radius-lg) border p-8 sm:p-10">
          <div className="space-y-6">
            <div className="border-border flex items-center justify-between gap-4 border-b pb-5">
              <Link href="/" prefetch={false} className="inline-flex items-center">
                <Image
                  src="/assets/aistudio/super_studio_transparent_cropped_5e437fc2.png"
                  alt="Super Studio EG"
                  width={1341}
                  height={696}
                  className="h-10 w-auto object-contain"
                />
              </Link>
              <span
                dir="ltr"
                className="font-display text-text-faint text-3xl font-black tracking-tight tabular-nums"
              >
                404
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="text-small text-text-muted font-medium">
                خطأ 404 · الصفحة غير موجودة
              </p>
              <h1 className="text-h2 text-text font-bold">
                تعذّر العثور على الصفحة المطلوبة
              </h1>
              <p className="text-body text-text-muted leading-relaxed">
                الرابط الذي حاولت فتحه غير متاح أو تم نقله. يمكنك العودة إلى الصفحة
                الرئيسية للمتابعة.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/"
                prefetch={false}
                className={buttonVariants({
                  variant: "primary",
                  size: "md",
                  className: "shrink-0 whitespace-nowrap",
                })}
              >
                العودة للرئيسية
              </Link>
              <Link
                href="/#contact"
                prefetch={false}
                className={buttonVariants({
                  variant: "secondary",
                  size: "md",
                  className: "shrink-0 whitespace-nowrap",
                })}
              >
                تواصل معنا
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
