import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceIcon } from "@/components/shared/ServiceIcon";
import { pickLocalizedText, type ServiceRecord } from "@/features/content/types";
import type { AppLocale } from "@/lib/i18n/routing";

export interface ServicesSectionProps {
  locale: AppLocale;
  label: string;
  title: string;
  subtitle: string;
  services: readonly ServiceRecord[];
}

export function ServicesSection({
  locale,
  label,
  title,
  subtitle,
  services,
}: ServicesSectionProps) {
  return (
    <Section id="services" spacing="lg" className="relative overflow-hidden">
      <div
        data-motion="parallax"
        data-parallax-speed="-75"
        aria-hidden="true"
        className="bg-accent-blue/10 pointer-events-none absolute -end-24 -top-24 size-96 rounded-full blur-[120px]"
      />
      <Container className="relative">
        <SectionHeading label={label} title={title} description={subtitle} />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {services.map((service, index) => {
            const indexLabel = String(index + 1).padStart(2, "0");
            const serviceTitle = pickLocalizedText(
              service.title_ar,
              service.title_en,
              locale
            );
            const serviceDesc = pickLocalizedText(
              service.description_ar,
              service.description_en,
              locale
            );

            return (
              <div key={service.id} data-motion="service-card" className="h-full">
                <article
                  data-motion="service-card-exit"
                  className="card-liquid flex h-full flex-col justify-between gap-8 p-7 sm:p-9"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      aria-hidden="true"
                      className="text-text-faint font-display text-[length:var(--text-h2)] leading-none font-black tabular-nums"
                    >
                      {indexLabel}
                    </span>
                    <div className="border-border bg-surface-2 text-text flex size-12 shrink-0 items-center justify-center rounded-(--radius-md) border">
                      <ServiceIcon iconKey={service.icon_key} className="size-5" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-h3 text-text font-bold">{serviceTitle}</h3>
                    {serviceDesc ? (
                      <p className="text-body text-text-muted leading-relaxed">
                        {serviceDesc}
                      </p>
                    ) : null}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
