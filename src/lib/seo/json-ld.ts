import { BUSINESS_LOCATION } from "@/config/site";
import {
  pickLocalizedText,
  type FaqRecord,
  type SiteSettingsRecord,
} from "@/features/content/types";
import type { AppLocale } from "@/lib/i18n/routing";
import { sanitizeHttpUrl } from "@/lib/security/sanitize";

export interface JsonLdDocument {
  "@context": "https://schema.org";
  "@type": string | readonly string[];
  [key: string]: unknown;
}

export function buildOrganizationJsonLd(
  siteUrl: string,
  settings: SiteSettingsRecord
): JsonLdDocument {
  const sameAs = [
    settings.facebook_url,
    settings.instagram_url,
    settings.tiktok_url,
    settings.youtube_url,
  ]
    .map((url) => sanitizeHttpUrl(url))
    .filter((url): url is string => Boolean(url));

  const doc: JsonLdDocument = {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    name: settings.brand_name,
    url: siteUrl,
    address: {
      "@type": "PostalAddress",
      addressLocality: BUSINESS_LOCATION.cityEn,
      addressRegion: BUSINESS_LOCATION.regionEn,
      addressCountry: BUSINESS_LOCATION.countryCode,
    },
    areaServed: [
      {
        "@type": "City",
        name: BUSINESS_LOCATION.cityEn,
      },
      {
        "@type": "Country",
        name: BUSINESS_LOCATION.countryEn,
      },
    ],
  };

  if (settings.contact_email.trim()) {
    doc.email = settings.contact_email.trim();
  }
  if (settings.phone.trim()) {
    doc.telephone = settings.phone.trim();
  }
  if (sameAs.length > 0) {
    doc.sameAs = sameAs;
  }

  return doc;
}

export function buildWebSiteJsonLd(
  siteUrl: string,
  name: string,
  locale: AppLocale
): JsonLdDocument {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: locale === "ar" ? siteUrl : `${siteUrl}/${locale}`,
    inLanguage: locale === "ar" ? "ar-EG" : "en-US",
  };
}

export function buildFaqJsonLd(
  faqs: readonly FaqRecord[],
  locale: AppLocale
): JsonLdDocument | null {
  const entities = faqs
    .map((faq) => {
      const question = pickLocalizedText(faq.question_ar, faq.question_en, locale);
      const answer = pickLocalizedText(faq.answer_ar, faq.answer_en, locale);
      if (!question || !answer) return null;
      return {
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  if (entities.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entities,
  };
}

export function serializeJsonLd(doc: JsonLdDocument): string {
  return JSON.stringify(doc).replace(/</g, "\\u003c");
}
