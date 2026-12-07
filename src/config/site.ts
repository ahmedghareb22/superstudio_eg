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
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) {
    return "http://localhost:3000";
  }
  return raw.replace(/\/+$/, "");
}

export const siteConfig: SiteConfig = {
  name: "Super Studio EG",
  shortName: "Super Studio",
  url: resolveSiteUrl(),
  defaultLocale: "ar",
  locales: ["ar", "en"],
  ogImage: "/og/default.png",
  contact: {
    email: "hello@superstudio.eg",
    phone: "",
    whatsapp: "",
  },
  socials: {
    github: "",
    linkedin: "",
    x: "",
  },
};
