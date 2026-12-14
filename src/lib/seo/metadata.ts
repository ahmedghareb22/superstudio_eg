import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getGoogleSiteVerification, isIndexingAllowed } from "@/lib/env";
import type { AppLocale } from "@/lib/i18n/routing";

export interface BuildMetadataOptions {
  title: string;
  description: string;
  locale: AppLocale;
  pathname?: string;
  image?: string;
  noIndex?: boolean;
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") {
    return "";
  }
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

function buildLocalizedUrl(locale: AppLocale, pathname: string): string {
  const normalized = normalizePath(pathname);
  if (locale === siteConfig.defaultLocale) {
    return `${siteConfig.url}${normalized || "/"}`;
  }
  return `${siteConfig.url}/${locale}${normalized}`;
}

export function buildMetadata({
  title,
  description,
  locale,
  pathname = "/",
  image,
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const canonical = buildLocalizedUrl(locale, pathname);
  const fullTitle = title.includes(siteConfig.name)
    ? title
    : `${title} | ${siteConfig.name}`;
  const resolvedImage = image ?? `/${locale}${siteConfig.ogImage}`;
  const ogImageUrl = resolvedImage.startsWith("http")
    ? resolvedImage
    : `${siteConfig.url}${resolvedImage}`;
  const shouldNoIndex = noIndex || !isIndexingAllowed();
  const googleVerification = getGoogleSiteVerification();

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical,
      languages: {
        ar: buildLocalizedUrl("ar", pathname),
        en: buildLocalizedUrl("en", pathname),
        "x-default": buildLocalizedUrl(siteConfig.defaultLocale, pathname),
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      url: canonical,
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImageUrl],
    },
    ...(googleVerification
      ? {
          verification: {
            google: googleVerification,
          },
        }
      : {}),
    robots: shouldNoIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
        },
  };
}
