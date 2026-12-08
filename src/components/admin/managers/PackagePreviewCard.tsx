"use client";

import { Check, Gift } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PackageInput } from "@/features/admin/schemas";
import { formatPrice } from "@/lib/format";
import type { AppLocale } from "@/lib/i18n/routing";

export function PackagePreviewCard({ pkg }: { pkg: PackageInput }) {
  const [previewLocale, setPreviewLocale] = useState<AppLocale>("ar");

  const isAr = previewLocale === "ar";
  const name = isAr ? pkg.name_ar || pkg.name_en : pkg.name_en || pkg.name_ar;
  const tagline = isAr
    ? pkg.tagline_ar || pkg.tagline_en
    : pkg.tagline_en || pkg.tagline_ar;
  const features = (isAr ? pkg.features_ar : pkg.features_en).filter(Boolean);
  const bonus = isAr ? pkg.bonus_ar || pkg.bonus_en : pkg.bonus_en || pkg.bonus_ar;
  const note = isAr ? pkg.note_ar || pkg.note_en : pkg.note_en || pkg.note_ar;
  const cta = isAr
    ? pkg.cta_label_ar || pkg.cta_label_en
    : pkg.cta_label_en || pkg.cta_label_ar;

  const numericPrice = Number(pkg.price) || 0;
  const numericOriginal =
    pkg.original_price !== null && pkg.original_price !== ""
      ? Number(pkg.original_price)
      : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="tech-label">معاينة حية على الموقع</span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={previewLocale === "ar" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setPreviewLocale("ar")}
          >
            عربي
          </Button>
          <Button
            type="button"
            variant={previewLocale === "en" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setPreviewLocale("en")}
          >
            EN
          </Button>
        </div>
      </div>

      <Card dir={isAr ? "rtl" : "ltr"} lang={previewLocale}>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>{name || (isAr ? "اسم الباقة" : "Package Name")}</CardTitle>
            {pkg.is_popular ? (
              <Badge variant="popular">{isAr ? "الأكثر طلباً" : "Most Popular"}</Badge>
            ) : null}
          </div>
          {tagline ? <CardDescription>{tagline}</CardDescription> : null}
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="space-y-1">
            {pkg.is_starting_from ? (
              <p className="text-text-muted text-xs">
                {isAr ? "تبدأ من" : "Starting from"}
              </p>
            ) : null}
            <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-h2 font-bold">
                {formatPrice(numericPrice, previewLocale)}
              </span>
              {numericOriginal && numericOriginal > numericPrice ? (
                <span className="text-h4 text-text-faint line-through">
                  {formatPrice(numericOriginal, previewLocale)}
                </span>
              ) : null}
            </div>
          </div>

          {features.length > 0 ? (
            <ul className="text-small space-y-2.5">
              {features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check
                    className="text-accent-magenta mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {bonus ? (
            <div className="border-border-strong bg-surface-2 text-small flex items-start gap-2.5 rounded-(--radius-md) border p-3">
              <Gift
                className="text-accent-orange mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{bonus}</span>
            </div>
          ) : null}

          {note ? <p className="text-text-muted text-xs">{note}</p> : null}
        </CardContent>

        <CardFooter>
          <Button type="button" className="w-full" size="md">
            {cta || (isAr ? "اطلب الباقة" : "Select package")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
