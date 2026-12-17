import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FALLBACK_SITE_CONTENT } from "@/config/fallbacks";
import { siteConfig } from "@/config/site";
import { resolveAllowedPackageSlug } from "@/features/contact/schema";
import {
  getFaqs,
  getPackages,
  getProcessSteps,
  getPublishedProjects,
  getServices,
  getSiteContent,
  getSiteSettings,
} from "@/features/content/queries";
import { pickLocalizedText } from "@/features/content/types";
import { HeroSection } from "@/features/hero/components/HeroSection";
import { ContactCtaSection } from "@/features/home/components/ContactCtaSection";
import { FaqSection } from "@/features/home/components/FaqSection";
import { MarqueeDivider } from "@/features/home/components/MarqueeDivider";
import { PackagesSection } from "@/features/home/components/PackagesSection";
import { ProcessSection } from "@/features/home/components/ProcessSection";
import { ProjectsSection } from "@/features/home/components/ProjectsSection";
import { ServicesSection } from "@/features/home/components/ServicesSection";
import { HomeMotion } from "@/features/motion/HomeMotion";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  serializeJsonLd,
} from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ package?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const [settings, contentMap] = await Promise.all([
    getSiteSettings(),
    getSiteContent(["home.hero.tagline"]),
  ]);

  const title =
    pickLocalizedText(
      settings.default_seo_title_ar,
      settings.default_seo_title_en,
      resolvedLocale
    ) ||
    settings.brand_name ||
    siteConfig.name;

  const taglineEntry = contentMap["home.hero.tagline"];
  const description =
    pickLocalizedText(
      settings.default_seo_description_ar,
      settings.default_seo_description_en,
      resolvedLocale
    ) || pickLocalizedText(taglineEntry?.valueAr, taglineEntry?.valueEn, resolvedLocale);

  return buildMetadata({
    title,
    description,
    locale: resolvedLocale,
    pathname: "/",
  });
}

export default async function HomePage({ params, searchParams }: PageProps) {
  const [{ locale }, { package: rawPackage }] = await Promise.all([params, searchParams]);
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  setRequestLocale(resolvedLocale);

  const [
    settings,
    contentMap,
    services,
    packages,
    processSteps,
    projects,
    faqs,
    tHome,
    tCommon,
  ] = await Promise.all([
    getSiteSettings(),
    getSiteContent(),
    getServices(),
    getPackages(),
    getProcessSteps(),
    getPublishedProjects(),
    getFaqs(),
    getTranslations("home"),
    getTranslations("common"),
  ]);

  const getContentText = (key: string): string => {
    const entry = contentMap[key];
    if (entry) {
      return pickLocalizedText(entry.valueAr, entry.valueEn, resolvedLocale);
    }
    const fallback = FALLBACK_SITE_CONTENT[key];
    return fallback
      ? pickLocalizedText(fallback.valueAr, fallback.valueEn, resolvedLocale)
      : "";
  };

  const preselectedPackageSlug = resolveAllowedPackageSlug(
    rawPackage,
    packages.map((pkg) => pkg.slug)
  );

  const organizationJsonLd = buildOrganizationJsonLd(siteConfig.url, settings);
  const webSiteJsonLd = buildWebSiteJsonLd(
    siteConfig.url,
    settings.brand_name || siteConfig.name,
    resolvedLocale
  );
  const faqJsonLd = buildFaqJsonLd(faqs, resolvedLocale);

  return (
    <HomeMotion locale={resolvedLocale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(webSiteJsonLd) }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
        />
      ) : null}

      <HeroSection />

      <ServicesSection
        locale={resolvedLocale}
        label={tHome("services.label")}
        title={getContentText("home.services.title")}
        subtitle={getContentText("home.services.subtitle")}
        services={services}
      />

      <PackagesSection
        locale={resolvedLocale}
        label={tHome("packages.label")}
        title={getContentText("home.packages.title")}
        subtitle={getContentText("home.packages.subtitle")}
        packages={packages}
        labels={{
          tabsAria: tHome("packages.tabsAria"),
          tabOneTime: tHome("packages.tabOneTime"),
          tabWebsites: tHome("packages.tabWebsites"),
          tabMonthly: tHome("packages.tabMonthly"),
          tabSingle: tHome("packages.tabSingle"),
          startingFrom: tHome("packages.startingFrom"),
          popular: tHome("packages.popular"),
          freeGift: tHome("packages.freeGift"),
          singleNotePrefix: tHome("packages.singleNotePrefix"),
        }}
      />

      <ProcessSection
        locale={resolvedLocale}
        label={tHome("process.label")}
        title={getContentText("home.process.title")}
        subtitle={getContentText("home.process.subtitle")}
        steps={processSteps}
      />

      <MarqueeDivider
        locale={resolvedLocale}
        wordsText={getContentText("home.marquee.words")}
      />

      <ProjectsSection
        locale={resolvedLocale}
        label={tHome("work.label")}
        title={getContentText("home.work.title")}
        subtitle={getContentText("home.work.subtitle")}
        emptySubtitle={getContentText("home.work.emptySubtitle")}
        projects={projects}
        labels={{
          featured: tHome("work.featured"),
          viewLive: tHome("work.viewLive"),
          comingSoonTitle: tHome("work.comingSoonTitle"),
          comingSoonBody: tHome("work.comingSoonBody"),
          comingSoonCta: tHome("work.comingSoonCta"),
        }}
      />

      <FaqSection
        locale={resolvedLocale}
        label={tHome("faq.label")}
        title={getContentText("home.faq.title")}
        subtitle={getContentText("home.faq.subtitle")}
        faqs={faqs}
      />

      <ContactCtaSection
        locale={resolvedLocale}
        label={tHome("contact.label")}
        title={getContentText("home.cta.title")}
        subtitle={getContentText("home.cta.subtitle")}
        directHeading={tHome("contact.directHeading")}
        whatsappLabel={tCommon("whatsappCta")}
        whatsappGreeting={tCommon("whatsappGreeting")}
        thankYouMessage={getContentText("home.cta.thankYou")}
        settings={settings}
        packages={packages}
        initialPackageSlug={preselectedPackageSlug}
        startingFromLabel={tHome("packages.startingFrom")}
        formLabels={{
          formTitle: tHome("contact.formTitle"),
          nameLabel: tHome("contact.nameLabel"),
          namePlaceholder: tHome("contact.namePlaceholder"),
          phoneLabel: tHome("contact.phoneLabel"),
          phonePlaceholder: tHome("contact.phonePlaceholder"),
          contactMethodLabel: tHome("contact.contactMethodLabel"),
          methodWhatsapp: tHome("contact.methodWhatsapp"),
          methodCall: tHome("contact.methodCall"),
          methodEmail: tHome("contact.methodEmail"),
          emailLabel: tHome("contact.emailLabel"),
          emailOptional: tHome("contact.emailOptional"),
          emailPlaceholder: tHome("contact.emailPlaceholder"),
          businessLabel: tHome("contact.businessLabel"),
          businessPlaceholder: tHome("contact.businessPlaceholder"),
          packageLabel: tHome("contact.packageLabel"),
          customPackageOption: tHome("contact.customPackageOption"),
          messageLabel: tHome("contact.messageLabel"),
          messagePlaceholder: tHome("contact.messagePlaceholder"),
          submit: tHome("contact.submit"),
          submitting: tHome("contact.submitting"),
          thankYouTitle: tHome("contact.thankYouTitle"),
          sendAnother: tHome("contact.sendAnother"),
          networkError: tHome("contact.networkError"),
          retrySubmit: tHome("contact.retrySubmit"),
          privacyNotice: tHome("contact.privacyNotice"),
          errors: {
            name: tHome("contact.errors.name"),
            phone: tHome("contact.errors.phone"),
            email: tHome("contact.errors.email"),
            package_slug: tHome("contact.errors.package_slug"),
            message: tHome("contact.errors.message"),
          },
        }}
      />
    </HomeMotion>
  );
}
