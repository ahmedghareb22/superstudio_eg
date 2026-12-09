import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { buttonVariants } from "@/components/ui/button";
import { HERO_CONFIG } from "@/features/hero/config";
import { LiquidHeroLoader } from "@/features/hero/components/LiquidHeroLoader";
import "@/features/hero/hero.css";

export async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <section data-hero data-state="loading" className="hero">
      <h1 data-hero-wordmark className="hero-wordmark">
        {HERO_CONFIG.wordmarkWide[0]}
      </h1>
      <LiquidHeroLoader />
      <div className="hero-overlay">
        <div className="hero-top-start">
          <p className="text-small text-text font-medium">{t("tagline")}</p>
          <SectionAnchorLink
            href="/#contact"
            className={buttonVariants({
              variant: "primary",
              size: "sm",
              className: "rounded-full",
            })}
          >
            <span>{t("cta")}</span>
            <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </SectionAnchorLink>
        </div>
        <div className="hero-bottom-start">
          <SectionAnchorLink
            href="/#work"
            className="text-small text-text inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
          >
            {t("browse")}
          </SectionAnchorLink>
        </div>
        <div className="hero-bottom-end text-small text-muted flex min-h-11 items-center font-medium">
          <span className="hero-hint-fine">{t("hint")}</span>
          <span className="hero-hint-coarse">{t("hintTouch")}</span>
        </div>
      </div>
    </section>
  );
}
