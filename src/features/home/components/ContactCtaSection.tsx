import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import {
  OrderForm,
  type OrderFormLabels,
  type OrderFormPackageOption,
} from "@/features/contact/components/OrderForm";
import {
  pickLocalizedText,
  type PackageRecord,
  type SiteSettingsRecord,
} from "@/features/content/types";
import { formatPrice } from "@/lib/format";
import type { AppLocale } from "@/lib/i18n/routing";

export interface ContactCtaSectionProps {
  locale: AppLocale;
  label: string;
  title: string;
  subtitle: string;
  directHeading: string;
  whatsappLabel: string;
  whatsappGreeting: string;
  thankYouMessage: string;
  settings: SiteSettingsRecord;
  packages: readonly PackageRecord[];
  initialPackageSlug: string;
  startingFromLabel: string;
  formLabels: OrderFormLabels;
}

export function ContactCtaSection({
  locale,
  label,
  title,
  subtitle,
  directHeading,
  whatsappLabel,
  whatsappGreeting,
  thankYouMessage,
  settings,
  packages,
  initialPackageSlug,
  startingFromLabel,
  formLabels,
}: ContactCtaSectionProps) {
  const packageOptions: OrderFormPackageOption[] = packages.map((pkg) => ({
    slug: pkg.slug,
    label: `${pickLocalizedText(pkg.name_ar, pkg.name_en, locale)} — ${pkg.is_starting_from ? `${startingFromLabel} ` : ""}${formatPrice(pkg.price, locale)}`,
  }));

  const address = pickLocalizedText(settings.address_ar, settings.address_en, locale);
  const workingHours = pickLocalizedText(
    settings.working_hours_ar,
    settings.working_hours_en,
    locale
  );
  const whatsappDigits = settings.whatsapp_number.replace(/\D/g, "");
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappGreeting)}`
    : null;
  const phone = settings.phone.trim();
  const contactEmail = settings.contact_email.trim();
  const hasDirectChannels = Boolean(
    whatsappHref || phone || contactEmail || address || workingHours
  );

  return (
    <Section id="contact" spacing="lg" className="border-border bg-surface-1/40 border-t">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <ScrollReveal className="space-y-8 lg:col-span-5">
            <div className="space-y-4">
              <p className="tech-label">{label}</p>
              <h2 className="display-heading text-[length:var(--text-h1)]">{title}</h2>
              {subtitle ? (
                <p className="text-body text-text-muted max-w-xl leading-relaxed">
                  {subtitle}
                </p>
              ) : null}
            </div>

            {hasDirectChannels ? (
              <div className="border-border space-y-4 border-t pt-6">
                <p className="tech-label">{directHeading}</p>
                <ul className="space-y-3">
                  {whatsappHref ? (
                    <li>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-small text-text hover:text-success inline-flex min-h-11 items-center gap-3 transition-colors"
                      >
                        <MessageCircle
                          className="text-success size-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{whatsappLabel}</span>
                      </a>
                    </li>
                  ) : null}

                  {phone ? (
                    <li>
                      <a
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="text-small text-text-muted hover:text-text inline-flex min-h-11 items-center gap-3 transition-colors"
                      >
                        <Phone className="size-4 shrink-0" aria-hidden="true" />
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
                        className="text-small text-text-muted hover:text-text inline-flex min-h-11 items-center gap-3 transition-colors"
                      >
                        <Mail className="size-4 shrink-0" aria-hidden="true" />
                        <span dir="ltr">{contactEmail}</span>
                      </a>
                    </li>
                  ) : null}

                  {address ? (
                    <li className="text-small text-text-muted flex items-center gap-3">
                      <MapPin className="size-4 shrink-0" aria-hidden="true" />
                      <span>{address}</span>
                    </li>
                  ) : null}

                  {workingHours ? (
                    <li className="text-small text-text-muted flex items-center gap-3">
                      <Clock className="size-4 shrink-0" aria-hidden="true" />
                      <span>{workingHours}</span>
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}
          </ScrollReveal>

          <ScrollReveal delayIndex={1} className="lg:col-span-7">
            <OrderForm
              locale={locale}
              packages={packageOptions}
              initialPackageSlug={initialPackageSlug}
              thankYouMessage={thankYouMessage}
              labels={formLabels}
            />
          </ScrollReveal>
        </div>
      </Container>
    </Section>
  );
}
