import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import {
  CUSTOM_PACKAGE_SLUG,
  resolveAllowedPackageSlug,
} from "@/features/contact/schema";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo/metadata";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ package?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  return buildMetadata({
    title: "Contact",
    description: "TODO: Contact page description",
    locale: resolvedLocale,
    pathname: "/contact",
  });
}

// TODO: Fetch active package slugs from features/packages/queries.ts, validate ?package=<slug>
// via resolveAllowedPackageSlug(), and pass preselectedPackageSlug + thank-you form UI.
export default async function ContactPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { package: rawPackage } = await searchParams;

  if (hasLocale(routing.locales, locale)) {
    setRequestLocale(locale);
  }

  const preselectedPackageSlug = resolveAllowedPackageSlug(rawPackage, [
    CUSTOM_PACKAGE_SLUG,
  ]);
  void preselectedPackageSlug;

  return <main>{/* TODO: Contact / order-lead form UI */}</main>;
}
