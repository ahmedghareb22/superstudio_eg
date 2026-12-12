import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { footerNavItems } from "@/config/navigation";
import { getSiteContent, getSiteSettings } from "@/features/content/queries";
import { pickLocalizedText } from "@/features/content/types";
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

  const phone = settings.phone.trim();
  const contactEmail = settings.contact_email.trim();
  const address = pickLocalizedText(settings.address_ar, settings.address_en, locale);
  const workingHours = pickLocalizedText(
    settings.working_hours_ar,
    settings.working_hours_en,
    locale
  );
  const hasContactDetails = Boolean(phone || contactEmail || address || workingHours);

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
            <SectionAnchorLink
              href="/"
              className="focus-visible:ring-accent-blue inline-flex items-center rounded-(--radius-sm) focus-visible:ring-2 focus-visible:outline-none"
            >
              <Image
                src={BRAND_LOGO_SRC}
                alt={brandName}
                width={1341}
                height={696}
                className="h-12 w-auto object-contain sm:h-14"
              />
            </SectionAnchorLink>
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

          {hasContactDetails ? (
            <div className="space-y-3">
              <h2 className="tech-label">{tFooter("contactHeading")}</h2>
              <ul className="text-small text-text-muted flex flex-col gap-2">
                {phone ? (
                  <li>
                    <a
                      href={`tel:${phone.replace(/\s+/g, "")}`}
                      className="hover:text-text inline-flex min-h-11 items-center transition-colors"
                    >
                      <span dir="ltr" className="tabular-nums">
                        {phone}
                      </span>
                    </a>
                  </li>
                ) : null}
                {contactEmail ? (
                  <li>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="hover:text-text inline-flex min-h-11 items-center transition-colors"
                    >
                      <span dir="ltr">{contactEmail}</span>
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
          ) : null}

          {socialLinks.length > 0 ? (
            <div className="space-y-3">
              <h2 className="tech-label">{tFooter("socialHeading")}</h2>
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
            </div>
          ) : null}
        </div>

        <div className="border-border text-small text-text-faint mt-12 border-t pt-6">
          <p>{tFooter("copyright", { year: currentYear, brand: brandName })}</p>
        </div>

        <div
          data-motion="footer-wordmark-wrap"
          aria-hidden="true"
          className="mt-10 overflow-hidden pt-2"
        >
          <p
            data-motion="footer-wordmark"
            dir="ltr"
            className="font-display text-text/12 text-center text-[clamp(2.5rem,11.5vw,10.5rem)] leading-[0.84] font-black tracking-[-0.045em] whitespace-nowrap uppercase select-none"
          >
            SUPER STUDIO
          </p>
        </div>
      </Container>
    </footer>
  );
}
