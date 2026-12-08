import type { AppLocale } from "@/lib/i18n/routing";

const westernNumberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/** Formats prices using Western digits (0-9) and locale currency label (ج.م / EGP). */
export function formatPrice(amount: number, locale: AppLocale): string {
  const formatted = westernNumberFormatter.format(amount);
  return locale === "ar" ? `${formatted} ج.م` : `${formatted} EGP`;
}
