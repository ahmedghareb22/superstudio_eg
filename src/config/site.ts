import type { AppLocale } from "@/lib/i18n/routing";

export interface SiteConfig {
  name: string;
  shortName: string;
  url: string;
  defaultLocale: AppLocale;
  locales: readonly AppLocale[];
  ogImage: string;
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
  };
  socials: {
    github: string;
    linkedin: string;
    x: string;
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
  defaultLocale: "ar",
  locales: ["ar", "en"],
  ogImage: "/og/default.png",
  contact: {
    email: "",
    phone: "",
    whatsapp: "",
  },
  socials: {
    github: "",
    linkedin: "",
    x: "",
  },
};
