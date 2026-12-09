"use client";

import { ArrowRight, Check, Gift } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useMemo, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { resolveAllowedPackageSlug } from "@/features/contact/schema";
import {
  pickLocalizedList,
  pickLocalizedText,
  type PackageRecord,
} from "@/features/content/types";
import { formatPrice } from "@/lib/format";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils";
import type { PackageType } from "@/types/database";

export interface PackagesTabsLabels {
  tabsAria: string;
  tabOneTime: string;
  tabMonthly: string;
  tabSingle: string;
  startingFrom: string;
  popular: string;
  freeGift: string;
  singleNotePrefix: string;
}

export interface PackagesTabsProps {
  locale: AppLocale;
  packages: readonly PackageRecord[];
  labels: PackagesTabsLabels;
}

const TAB_ORDER: readonly PackageType[] = ["one_time", "monthly", "single"];

export function PackagesTabs({ locale, packages, labels }: PackagesTabsProps) {
  const prefersReducedMotion = useReducedMotion();

  const grouped = useMemo(() => {
    const byType: Record<PackageType, PackageRecord[]> = {
      one_time: [],
      monthly: [],
      single: [],
    };
    for (const pkg of packages) {
      byType[pkg.type].push(pkg);
    }
    return byType;
  }, [packages]);

  const visibleTabs = useMemo(
    () => TAB_ORDER.filter((type) => grouped[type].length > 0),
    [grouped]
  );

  const defaultTab: PackageType = visibleTabs.includes("one_time")
    ? "one_time"
    : (visibleTabs[0] ?? "one_time");

  const [selectedTab, setSelectedTab] = useState<PackageType>(defaultTab);
  const activeTab = visibleTabs.includes(selectedTab) ? selectedTab : defaultTab;

  const activePackageSlugs = useMemo(() => packages.map((pkg) => pkg.slug), [packages]);

  const tabLabel = (type: PackageType): string => {
    switch (type) {
      case "one_time":
        return labels.tabOneTime;
      case "monthly":
        return labels.tabMonthly;
      case "single":
        return labels.tabSingle;
    }
  };

  const getPackageHref = (rawSlug: string): string => {
    const safeSlug = resolveAllowedPackageSlug(rawSlug, activePackageSlugs);
    const basePath = locale === routing.defaultLocale ? "/" : `/${locale}`;
    return `${basePath}?package=${encodeURIComponent(safeSlug)}`;
  };

  const handleSelectPackage = (event: MouseEvent<HTMLAnchorElement>, rawSlug: string) => {
    event.preventDefault();
    const safeSlug = resolveAllowedPackageSlug(rawSlug, activePackageSlugs);
    const nextUrl = getPackageHref(safeSlug);
    window.history.replaceState(null, "", nextUrl);
    window.dispatchEvent(
      new CustomEvent("superstudio:select-package", { detail: safeSlug })
    );
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const visiblePackages = grouped[activeTab];

  if (visibleTabs.length === 0) {
    return null;
  }

  return (
    <div className="mt-10 space-y-8">
      {visibleTabs.length > 1 ? (
        <div
          role="tablist"
          aria-label={labels.tabsAria}
          className="border-border bg-surface-1 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-(--radius-pill) border p-1.5"
        >
          {visibleTabs.map((type) => {
            const isSelected = activeTab === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                id={`pkg-tab-${type}`}
                aria-selected={isSelected}
                aria-controls={`pkg-panel-${type}`}
                onClick={() => setSelectedTab(type)}
                className={cn(
                  "text-small focus-visible:ring-accent-blue min-h-11 shrink-0 cursor-pointer rounded-(--radius-pill) px-5 py-2 font-medium whitespace-nowrap transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none",
                  isSelected
                    ? "bg-text text-bg"
                    : "text-text-muted hover:bg-surface-2 hover:text-text"
                )}
              >
                {tabLabel(type)}
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        role="tabpanel"
        id={`pkg-panel-${activeTab}`}
        aria-labelledby={visibleTabs.length > 1 ? `pkg-tab-${activeTab}` : undefined}
      >
        {activeTab === "single" ? (
          <div className="space-y-4">
            {visiblePackages.map((pkg) => {
              const name = pickLocalizedText(pkg.name_ar, pkg.name_en, locale);
              const tagline = pickLocalizedText(pkg.tagline_ar, pkg.tagline_en, locale);
              const features = pickLocalizedList(
                pkg.features_ar,
                pkg.features_en,
                locale
              );
              const note = pickLocalizedText(pkg.note_ar, pkg.note_en, locale);
              const ctaLabel = pickLocalizedText(
                pkg.cta_label_ar,
                pkg.cta_label_en,
                locale
              );

              return (
                <article
                  key={pkg.id}
                  className="card-liquid flex flex-col justify-between gap-5 p-6 sm:p-7 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="tech-label">{labels.singleNotePrefix}</span>
                      <h3 className="text-h4 text-text font-bold">{name}</h3>
                    </div>
                    {tagline ? (
                      <p className="text-small text-text-muted">{tagline}</p>
                    ) : null}
                    {features.length > 0 ? (
                      <p className="text-small text-text-muted">{features.join(" · ")}</p>
                    ) : null}
                    {note ? <p className="text-text-faint text-xs">{note}</p> : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-4 md:gap-6">
                    <div className="flex items-baseline gap-2.5">
                      {pkg.is_starting_from ? (
                        <span className="text-text-muted text-xs">
                          {labels.startingFrom}
                        </span>
                      ) : null}
                      <span className="text-h3 text-text font-black tabular-nums">
                        {formatPrice(pkg.price, locale)}
                      </span>
                      {pkg.original_price && pkg.original_price > pkg.price ? (
                        <span className="text-small text-text-faint tabular-nums line-through">
                          {formatPrice(pkg.original_price, locale)}
                        </span>
                      ) : null}
                    </div>

                    <a
                      href={getPackageHref(pkg.slug)}
                      onClick={(e) => handleSelectPackage(e, pkg.slug)}
                      className={buttonVariants({
                        variant: "secondary",
                        size: "sm",
                      })}
                    >
                      <span>{ctaLabel}</span>
                      <ArrowRight
                        className="size-4 shrink-0 rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-6",
              visiblePackages.length === 1
                ? "max-w-xl"
                : visiblePackages.length === 2
                  ? "md:grid-cols-2"
                  : visiblePackages.length === 3
                    ? "md:grid-cols-2 lg:grid-cols-3"
                    : "md:grid-cols-2 xl:grid-cols-4"
            )}
          >
            {visiblePackages.map((pkg) => {
              const name = pickLocalizedText(pkg.name_ar, pkg.name_en, locale);
              const tagline = pickLocalizedText(pkg.tagline_ar, pkg.tagline_en, locale);
              const features = pickLocalizedList(
                pkg.features_ar,
                pkg.features_en,
                locale
              );
              const bonus = pickLocalizedText(pkg.bonus_ar, pkg.bonus_en, locale);
              const note = pickLocalizedText(pkg.note_ar, pkg.note_en, locale);
              const ctaLabel = pickLocalizedText(
                pkg.cta_label_ar,
                pkg.cta_label_en,
                locale
              );

              return (
                <article
                  key={pkg.id}
                  className={cn(
                    pkg.is_popular ? "card-popular" : "card-liquid",
                    "flex h-full flex-col justify-between gap-6 p-7"
                  )}
                >
                  <div className="space-y-5">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-h3 text-text font-bold">{name}</h3>
                        {pkg.is_popular ? (
                          <Badge variant="popular" className="shrink-0">
                            {labels.popular}
                          </Badge>
                        ) : null}
                      </div>
                      {tagline ? (
                        <p className="text-small text-text-muted leading-relaxed">
                          {tagline}
                        </p>
                      ) : null}
                    </div>

                    <div className="border-border space-y-1 border-y py-4">
                      {pkg.is_starting_from ? (
                        <span className="text-text-muted block text-xs font-medium">
                          {labels.startingFrom}
                        </span>
                      ) : null}
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="text-h2 text-text leading-none font-black tabular-nums">
                          {formatPrice(pkg.price, locale)}
                        </span>
                        {pkg.original_price && pkg.original_price > pkg.price ? (
                          <span className="text-body text-text-faint tabular-nums line-through">
                            {formatPrice(pkg.original_price, locale)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {features.length > 0 ? (
                      <ul className="space-y-3">
                        {features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <Check
                              className="text-success mt-1 size-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="text-small text-text leading-relaxed">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {bonus ? (
                      <div className="badge-popular inline-flex w-full items-start gap-2 rounded-(--radius-md) px-3.5 py-2.5 text-xs leading-relaxed font-medium">
                        <Gift
                          className="text-accent-magenta mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <span className="font-bold">{labels.freeGift}: </span>
                          <span className="text-text-muted">{bonus}</span>
                        </div>
                      </div>
                    ) : null}

                    {note ? (
                      <p className="text-text-muted text-xs leading-relaxed">{note}</p>
                    ) : null}
                  </div>

                  <a
                    href={getPackageHref(pkg.slug)}
                    onClick={(e) => handleSelectPackage(e, pkg.slug)}
                    className={cn(
                      buttonVariants({
                        variant: pkg.is_popular ? "primary" : "secondary",
                        size: "md",
                      }),
                      "w-full"
                    )}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="size-4 shrink-0 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </a>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
