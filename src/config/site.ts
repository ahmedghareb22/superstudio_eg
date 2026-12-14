import type { AppLocale } from "@/lib/i18n/routing";

export const BUSINESS_LOCATION = {
  cityEn: "Alexandria",
  cityAr: "الإسكندرية",
  regionEn: "Alexandria Governorate",
  regionAr: "محافظة الإسكندرية",
  countryEn: "Egypt",
  countryAr: "مصر",
  countryCode: "EG",
} as const;

export interface SiteConfig {
  name: string;
  shortName: string;
  url: string;
  location: typeof BUSINESS_LOCATION;
  defaultLocale: AppLocale;
  locales: readonly AppLocale[];
  ogImage: string;
  features: {
    whatsappFloat: boolean;
    designSystemPreview: boolean;
  };
}

function resolveSiteUrl(): string {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicitUrl) {
    return explicitUrl.replace(/\/+$/, "");
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();

  if (vercelHost) {
    const withProtocol = vercelHost.startsWith("http")
      ? vercelHost
      : `https://${vercelHost}`;
    return withProtocol.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

export const siteConfig: SiteConfig = {
  name: "Super Studio EG",
  shortName: "Super Studio",
  url: resolveSiteUrl(),
  location: BUSINESS_LOCATION,
  defaultLocale: "ar",
  locales: ["ar", "en"],
  ogImage: "/opengraph-image",
  features: {
    whatsappFloat: true,
    designSystemPreview:
      process.env.NODE_ENV !== "production" && process.env.VERCEL_ENV !== "production",
  },
};
