import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { buttonVariants } from "@/components/ui/button";
import { getSiteContent } from "@/features/content/queries";
import { pickLocalizedText } from "@/features/content/types";
import { HERO_CONFIG } from "@/features/hero/config";
import { LiquidHeroLoader } from "@/features/hero/components/LiquidHeroLoader";
import type { AppLocale } from "@/lib/i18n/routing";
import "@/features/hero/hero.css";

export async function HeroSection() {
  const [rawLocale, t, contentMap] = await Promise.all([
    getLocale(),
    getTranslations("hero"),
    getSiteContent([
      "home.hero.heading",
      "home.hero.tagline",
      "home.hero.cta",
      "home.hero.browse",
      "home.hero.hint",
    ]),
  ]);

  const locale: AppLocale = rawLocale === "en" ? "en" : "ar";

  const readHeroText = (
    key:
      | "home.hero.heading"
      | "home.hero.tagline"
      | "home.hero.cta"
      | "home.hero.browse"
      | "home.hero.hint",
    fallbackKey: "heading" | "tagline" | "cta" | "browse" | "hint"
  ): string => {
    const entry = contentMap[key];
    return pickLocalizedText(entry?.valueAr, entry?.valueEn, locale) || t(fallbackKey);
  };

  const headingSummary = readHeroText("home.hero.heading", "heading");
  const tagline = readHeroText("home.hero.tagline", "tagline");
  const cta = readHeroText("home.hero.cta", "cta");
  const browse = readHeroText("home.hero.browse", "browse");
  const hint = readHeroText("home.hero.hint", "hint");

  return (
    <section id="hero" data-hero data-state="loading" className="hero">
      <div
        data-motion="hero-wordmark-stage"
        className="pointer-events-none absolute inset-0 origin-center"
      >
        <h1 data-hero-wordmark className="hero-wordmark">
          {HERO_CONFIG.wordmarkWide[0]}
          {headingSummary ? (
            <span className="sr-only">{` — ${headingSummary}`}</span>
          ) : null}
        </h1>
        <LiquidHeroLoader />
      </div>
      <div data-motion="hero-overlay" className="hero-overlay">
        <div className="hero-top-start">
          <p className="text-small text-text font-medium">{tagline}</p>
          <SectionAnchorLink
            href="/#contact"
            className={buttonVariants({
              variant: "primary",
              size: "sm",
              className: "rounded-full",
            })}
          >
            <span>{cta}</span>
            <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </SectionAnchorLink>
        </div>
        <div className="hero-bottom-start">
          <SectionAnchorLink
            href="/#work"
            className="text-small text-text inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
          >
            {browse}
          </SectionAnchorLink>
        </div>
        <div className="hero-bottom-end text-small text-muted flex min-h-11 items-center font-medium">
          <span className="hero-hint-fine">{hint}</span>
          <span className="hero-hint-coarse">{t("hintTouch")}</span>
        </div>
      </div>
    </section>
  );
}
