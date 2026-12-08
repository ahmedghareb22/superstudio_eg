import type { AppLocale } from "@/lib/i18n/routing";
import type { Database, PackageType } from "@/types/database";

export type SiteSettingsRecord = Database["public"]["Tables"]["site_settings"]["Row"];
export type SiteContentRecord = Database["public"]["Tables"]["site_content"]["Row"];
export type ServiceRecord = Database["public"]["Tables"]["services"]["Row"];
export type PackageRecord = Database["public"]["Tables"]["packages"]["Row"];
export type ProcessStepRecord = Database["public"]["Tables"]["process_steps"]["Row"];
export type FaqRecord = Database["public"]["Tables"]["faqs"]["Row"];
export type ProjectRecord = Database["public"]["Tables"]["projects"]["Row"];

export type PackageGroupType = PackageType;

export interface LocalizedSiteContentEntry {
  key: string;
  valueAr: string;
  valueEn: string;
}

/**
 * Bilingual fallback rule: if the target language string is empty, return the other language.
 */
export function pickLocalizedText(
  valueAr: string | null | undefined,
  valueEn: string | null | undefined,
  locale: AppLocale
): string {
  const ar = (valueAr ?? "").trim();
  const en = (valueEn ?? "").trim();
  if (locale === "ar") {
    return ar.length > 0 ? ar : en;
  }
  return en.length > 0 ? en : ar;
}

export function pickLocalizedList(
  listAr: readonly string[] | null | undefined,
  listEn: readonly string[] | null | undefined,
  locale: AppLocale
): string[] {
  const cleanAr = (listAr ?? []).map((item) => item.trim()).filter(Boolean);
  const cleanEn = (listEn ?? []).map((item) => item.trim()).filter(Boolean);

  if (locale === "ar") {
    return cleanAr.length > 0 ? cleanAr : cleanEn;
  }
  return cleanEn.length > 0 ? cleanEn : cleanAr;
}
