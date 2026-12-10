import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import NextLink from "next/link";
import { Container } from "@/components/layout/Container";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { footerNavItems } from "@/config/navigation";
import { getSiteContent, getSiteSettings } from "@/features/content/queries";
import { pickLocalizedText } from "@/features/content/types";
import { Link } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { sanitizeHttpUrl } from "@/lib/security/sanitize";

const BRAND_LOGO_SRC = "/assets/aistudio/super_studio_transparent_cropped_5e437fc2.png";

export async function Footer() {
  const [rawLocale, tCommon, tNav, tFooter, settings, contentMap] = await Promise.all([
    getLocale(),
    getTranslations("common"),
    getTranslations("nav"),
    getTranslations("footer"),
    getSiteSettings(),
    getSiteContent(["footer.about"]),
  ]);

  const locale: AppLocale = rawLocale === "en" ? "en" : "ar";
  const currentYear = new Date().getFullYear();
  const brandName = settings.brand_name.trim() || tCommon("brandName");

  const aboutEntry = contentMap["footer.about"];
  const aboutText =
    pickLocalizedText(aboutEntry?.valueAr, aboutEntry?.valueEn, locale) ||
    tFooter("taglinePlaceholder");

  const address = pickLocalizedText(settings.address_ar, settings.address_en, locale);
  const workingHours = pickLocalizedText(
    settings.working_hours_ar,
    settings.working_hours_en,
    locale
  );

  const socialLinks = [
    { label: tFooter("socialFacebook"), href: sanitizeHttpUrl(settings.facebook_url) },
    { label: tFooter("socialInstagram"), href: sanitizeHttpUrl(settings.instagram_url) },
    { label: tFooter("socialTiktok"), href: sanitizeHttpUrl(settings.tiktok_url) },
    { label: tFooter("socialYoutube"), href: sanitizeHttpUrl(settings.youtube_url) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="border-border bg-bg text-text border-t py-14">
      <Container>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 lg:col-span-1">
            <Link
              href="/"
              prefetch={false}
              className="focus-visible:ring-accent-blue inline-flex items-center rounded-(--radius-sm) focus-visible:ring-2 focus-visible:outline-none"
            >
              <Image
                src={BRAND_LOGO_SRC}
                alt={brandName}
                width={1341}
                height={696}
                className="h-12 w-auto object-contain sm:h-14"
              />
            </Link>
            <p className="text-small text-text-muted max-w-sm leading-relaxed">
              {aboutText}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="tech-label">{tFooter("navigationHeading")}</h2>
            <ul className="flex flex-col gap-1">
              {footerNavItems.map((item) => (
                <li key={item.href}>
                  <SectionAnchorLink
                    href={item.href}
                    className="text-small text-text-muted hover:text-text inline-flex min-h-11 items-center transition-colors"
                  >
                    {tNav(item.key)}
                  </SectionAnchorLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="tech-label">{tFooter("contactHeading")}</h2>
            <ul className="text-small text-text-muted flex flex-col gap-2">
              {settings.phone.trim() ? (
                <li>
                  <a
                    href={`tel:${settings.phone.trim().replace(/\s+/g, "")}`}
                    className="hover:text-text inline-flex min-h-11 items-center transition-colors"
                  >
                    <span dir="ltr" className="tabular-nums">
                      {settings.phone}
                    </span>
                  </a>
                </li>
              ) : null}
              {settings.contact_email.trim() ? (
                <li>
                  <a
                    href={`mailto:${settings.contact_email.trim()}`}
                    className="hover:text-text inline-flex min-h-11 items-center transition-colors"
                  >
                    <span dir="ltr">{settings.contact_email}</span>
                  </a>
                </li>
              ) : null}
              {address ? (
                <li className="text-text-muted pt-1">
                  <span className="text-text-faint">{tFooter("addressLabel")}: </span>
                  {address}
                </li>
              ) : null}
              {workingHours ? (
                <li className="text-text-muted">
                  <span className="text-text-faint">{tFooter("hoursLabel")}: </span>
                  {workingHours}
                </li>
              ) : null}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="tech-label">{tFooter("socialHeading")}</h2>
            {socialLinks.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {socialLinks.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-small text-text-muted hover:text-text inline-flex min-h-11 items-center transition-colors"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <div className="border-border text-small text-text-faint mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
          <p>{tFooter("copyright", { year: currentYear, brand: brandName })}</p>
          <NextLink
            href="/admin"
            prefetch={false}
            className="text-text-faint hover:text-text inline-flex min-h-11 items-center text-xs transition-colors"
          >
            {locale === "ar" ? "لوحة الإدارة" : "Admin"}
          </NextLink>
        </div>
      </Container>
    </footer>
  );
}
