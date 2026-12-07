import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  return buildMetadata({
    title: slug,
    description: "TODO: Project case study description",
    locale: resolvedLocale,
    pathname: `/portfolio/${slug}`,
  });
}

// TODO: Load published project by slug via features/portfolio/queries.ts and call notFound() if missing.
export default async function PortfolioDetailPage({ params }: PageProps) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) {
    setRequestLocale(locale);
  }

  return <main>{/* TODO: Portfolio project detail page */}</main>;
}
