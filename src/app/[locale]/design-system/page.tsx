import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/features/auth/session";
import { formatPrice } from "@/lib/format";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

const SURFACE_SWATCHES = [
  { name: "--bg", hex: "#0b0b0c", cls: "bg-bg text-text border border-border" },
  {
    name: "--surface-1",
    hex: "#111113",
    cls: "bg-surface-1 text-text border border-border",
  },
  {
    name: "--surface-2",
    hex: "#17171a",
    cls: "bg-surface-2 text-text border border-border",
  },
  { name: "--text", hex: "#f4f4f1", cls: "bg-text text-bg" },
  { name: "--text-muted", hex: "#9a9a95", cls: "bg-text-muted text-bg" },
  { name: "--text-faint", hex: "#5d5d59", cls: "bg-text-faint text-text" },
] as const;

const ACCENT_SWATCHES = [
  { name: "--accent-magenta", hex: "#ff1f8e", cls: "bg-accent-magenta text-text" },
  { name: "--accent-orange", hex: "#ff6a00", cls: "bg-accent-orange text-bg" },
  { name: "--accent-blue", hex: "#1b2bff", cls: "bg-accent-blue text-text" },
  { name: "--accent-violet", hex: "#3a1f8f", cls: "bg-accent-violet text-text" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: "designSystem" });
  return buildMetadata({
    title: t("title"),
    description: t("subtitle"),
    locale: resolved as AppLocale,
    pathname: "/design-system",
    noIndex: true,
  });
}

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!siteConfig.features.designSystemPreview) notFound();
  if (process.env.NODE_ENV === "production") await requireAdmin();

  const { locale } = await params;
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);
  const t = await getTranslations("designSystem");

  return (
    <main>
      <Section spacing="md" className="bg-bg">
        <Container className="space-y-16">
          <header className="border-border space-y-4 border-b pb-8">
            <p className="tech-label">{t("sectionLabel")}</p>
            <h1 className="display-heading text-[length:var(--text-h1)]">{t("title")}</h1>
            <p className="text-body text-text-muted max-w-2xl">{t("subtitle")}</p>
          </header>

          <section className="space-y-6">
            <h2 className="tech-label">{t("surfacesHeading")}</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {SURFACE_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className={`flex min-h-24 flex-col justify-between rounded-(--radius-md) p-4 ${swatch.cls}`}
                >
                  <span className="text-small font-mono opacity-80">{swatch.hex}</span>
                  <span className="text-small font-medium">{swatch.name}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("accentsHeading")}</h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {ACCENT_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className={`flex min-h-24 flex-col justify-between rounded-(--radius-md) p-4 ${swatch.cls}`}
                >
                  <span className="text-small font-mono opacity-90">{swatch.hex}</span>
                  <span className="text-small font-medium">{swatch.name}</span>
                </div>
              ))}
              <div className="border-border bg-surface-1 flex min-h-24 flex-col justify-between rounded-(--radius-md) border p-4">
                <Badge variant="popular" className="self-start">
                  --gradient-liquid
                </Badge>
                <span className="text-small text-text-muted">Glow & border only</span>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("typographyHeading")}</h2>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card lang="en" dir="ltr">
                <CardHeader>
                  <p className="tech-label">{t("englishComparisonLabel")}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="display-heading text-[length:var(--text-h1)]">
                    {t("heroSample")}
                  </p>
                  <p className="display-heading text-[length:var(--text-h2)]">
                    {t("h1Sample")}
                  </p>
                  <p className="text-[length:var(--text-h3)] font-bold">
                    {t("h2Sample")}
                  </p>
                  <p className="text-body text-text-muted">{t("bodySample")}</p>
                  <p className="tech-label">{t("techLabelSample")}</p>
                </CardContent>
              </Card>

              <Card lang="ar" dir="rtl">
                <CardHeader>
                  <p className="tech-label">{t("arabicComparisonLabel")}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="display-heading text-[length:var(--text-h1)]">
                    {t("arH1Sample")}
                  </p>
                  <p className="display-heading text-[length:var(--text-h2)]">
                    {t("arH2Sample")}
                  </p>
                  <p className="text-[length:var(--text-h3)] font-bold">
                    {t("h3Sample")}
                  </p>
                  <p className="text-body text-text-muted">{t("arBodySample")}</p>
                  <p className="tech-label">{t("arTechLabelSample")}</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("sectionHeadingTitle")}</h2>
            <div className="border-border bg-surface-1 rounded-(--radius-lg) border p-8 sm:p-10">
              <SectionHeading
                label={t("sectionSampleLabel")}
                title={t("sectionSampleTitle")}
                description={t("sectionSampleDescription")}
              />
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("buttonsHeading")}</h2>
            <Card>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm">{t("btnPrimary")}</Button>
                  <Button size="md">{t("btnPrimary")}</Button>
                  <Button size="lg">{t("btnPrimary")}</Button>
                  <Button variant="secondary">{t("btnSecondary")}</Button>
                  <Button variant="ghost">{t("btnGhost")}</Button>
                  <Button disabled>{t("btnDisabled")}</Button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="popular">{t("badgePopular")}</Badge>
                  <Badge>{t("badgeDefault")}</Badge>
                  <Badge variant="accent">{t("badgeAccent")}</Badge>
                  <Badge variant="success">{t("badgeSuccess")}</Badge>
                  <Badge variant="error">{t("badgeError")}</Badge>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("cardsHeading")}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("cardOneTitle")}</CardTitle>
                  <CardDescription>{t("cardOneDesc")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-body text-text-muted">{t("cardOneBody")}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle>{t("cardTwoTitle")}</CardTitle>
                    <Badge variant="popular">{t("badgePopular")}</Badge>
                  </div>
                  <CardDescription>{t("cardTwoDesc")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-body text-text-muted">{t("cardTwoBody")}</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("formsHeading")}</h2>
            <Card>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ds-name">{t("fieldNameLabel")}</Label>
                  <Input id="ds-name" placeholder={t("fieldNamePlaceholder")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ds-package">{t("fieldPackageLabel")}</Label>
                  <Select id="ds-package" defaultValue="one">
                    <option value="one">{t("fieldPackageOptionOne")}</option>
                    <option value="two">{t("fieldPackageOptionTwo")}</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ds-error">{t("fieldErrorLabel")}</Label>
                  <Input
                    id="ds-error"
                    aria-invalid="true"
                    defaultValue={t("fieldNamePlaceholder")}
                  />
                  <p className="text-small text-error">{t("fieldErrorHint")}</p>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="ds-message">{t("fieldMessageLabel")}</Label>
                  <Textarea id="ds-message" placeholder={t("fieldMessagePlaceholder")} />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("pricingHeading")}</h2>
            <Card>
              <CardContent className="flex flex-wrap items-baseline justify-between gap-4">
                <span className="text-body text-text-muted">
                  {t("priceStandardLabel")}
                </span>
                <div className="flex flex-wrap items-baseline gap-6 tabular-nums">
                  <span className="text-h2 font-bold">
                    {formatPrice(2500, resolvedLocale)}
                  </span>
                  <span className="text-h3 text-text-muted">
                    {formatPrice(5000, resolvedLocale)}
                  </span>
                  <span className="text-h4 text-text-faint line-through">
                    {formatPrice(6000, resolvedLocale)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-6">
            <h2 className="tech-label">{t("revealHeading")}</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {[t("revealItemOne"), t("revealItemTwo"), t("revealItemThree")].map(
                (item, index) => (
                  <ScrollReveal key={item} delayIndex={index}>
                    <Card>
                      <CardHeader>
                        <CardTitle>{item}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-small text-text-muted">
                          {t("revealItemSubtext")}
                        </p>
                      </CardContent>
                    </Card>
                  </ScrollReveal>
                )
              )}
            </div>
          </section>
        </Container>
      </Section>
    </main>
  );
}
