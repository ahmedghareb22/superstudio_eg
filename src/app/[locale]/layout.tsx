import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Cairo, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipToContent } from "@/components/layout/SkipToContent";
import { FloatingWhatsApp } from "@/components/shared/FloatingWhatsApp";
import { LiquidCursor } from "@/components/shared/LiquidCursor";
import { PageLoaderController } from "@/components/shared/PageLoaderController";
import { siteConfig } from "@/config/site";
import "@/features/hero/hero.css";
import { SmoothScrollProvider } from "@/features/motion/SmoothScrollProvider";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo/metadata";
import "../globals.css";

const display = Inter({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const arabicFont = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-arabic",
  display: "swap",
});

const latinFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-latin",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams(): Array<{ locale: AppLocale }> {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "metadata",
  });

  return buildMetadata({
    title: t("title") || siteConfig.name,
    description: t("description"),
    locale: resolvedLocale,
    pathname: "/",
  });
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`dark ${display.variable} ${arabicFont.variable} ${latinFont.variable}`}
    >
      <body className="bg-bg text-text flex min-h-dvh flex-col">
        <div aria-hidden="true" className="ink-grain" />
        <NextIntlClientProvider messages={messages}>
          <SmoothScrollProvider>
            <PageLoaderController>
              <SkipToContent />
              <Header />
              <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </div>
              <Footer />
              <FloatingWhatsApp />
            </PageLoaderController>
          </SmoothScrollProvider>
        </NextIntlClientProvider>
        <LiquidCursor />
      </body>
    </html>
  );
}
