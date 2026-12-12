import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/Container";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { MobileMenu, type MobileNavLink } from "@/components/layout/MobileMenu";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { buttonVariants } from "@/components/ui/button";
import { homeAnchorNavItems } from "@/config/navigation";
import { getSiteSettings } from "@/features/content/queries";

const BRAND_LOGO_SRC = "/assets/aistudio/super_studio_transparent_cropped_5e437fc2.png";

export async function Header() {
  const [locale, tCommon, tNav, settings] = await Promise.all([
    getLocale(),
    getTranslations("common"),
    getTranslations("nav"),
    getSiteSettings(),
  ]);

  const brandName = settings.brand_name.trim() || tCommon("brandName");
  const navLinks: MobileNavLink[] = homeAnchorNavItems.map((item) => ({
    label: tNav(item.key),
    href: item.href,
  }));

  return (
    <header
      data-site-header
      data-scrolled="false"
      data-hidden="false"
      className="sticky top-0 z-(--z-sticky) h-(--header-height) w-full border-b"
    >
      <Container className="flex h-full items-center justify-between gap-4 lg:gap-8">
        <SectionAnchorLink
          href="/"
          className="focus-visible:ring-accent-blue inline-flex shrink-0 items-center rounded-(--radius-sm) focus-visible:ring-2 focus-visible:outline-none"
        >
          <Image
            src={BRAND_LOGO_SRC}
            alt={brandName}
            width={1341}
            height={696}
            priority
            className="h-10 w-auto object-contain sm:h-11"
          />
        </SectionAnchorLink>

        <nav
          aria-label={brandName}
          className="hidden items-center gap-6 md:flex lg:gap-8"
        >
          {navLinks.map((item) => (
            <SectionAnchorLink
              key={item.href}
              href={item.href}
              className="text-small text-text-muted hover:text-text shrink-0 font-medium whitespace-nowrap underline-offset-4 transition-colors hover:underline"
            >
              {item.label}
            </SectionAnchorLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden md:block">
            <LanguageSwitcher
              label={tCommon("switchLanguage")}
              ariaLabel={tCommon("switchLanguageAria")}
            />
          </div>

          <SectionAnchorLink
            href="/#contact"
            className={buttonVariants({
              variant: "primary",
              size: "sm",
              className: "hidden whitespace-nowrap sm:inline-flex",
            })}
          >
            <span>{tCommon("startProject")}</span>
            <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </SectionAnchorLink>

          <MobileMenu
            brandName={brandName}
            links={navLinks}
            ctaLabel={tCommon("startProject")}
            openMenuLabel={tCommon("openMenu")}
            closeMenuLabel={tCommon("closeMenu")}
            switchLanguageLabel={tCommon("switchLanguage")}
            switchLanguageAriaLabel={tCommon("switchLanguageAria")}
            isRtl={locale === "ar"}
          />
        </div>
      </Container>
    </header>
  );
}
