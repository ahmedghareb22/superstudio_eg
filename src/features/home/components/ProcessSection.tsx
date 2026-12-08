import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { pickLocalizedText, type ProcessStepRecord } from "@/features/content/types";
import type { AppLocale } from "@/lib/i18n/routing";

export interface ProcessSectionProps {
  locale: AppLocale;
  label: string;
  title: string;
  subtitle: string;
  steps: readonly ProcessStepRecord[];
}

export function ProcessSection({
  locale,
  label,
  title,
  subtitle,
  steps,
}: ProcessSectionProps) {
  return (
    <Section id="process" spacing="lg">
      <Container>
        <ScrollReveal>
          <SectionHeading label={label} title={title} description={subtitle} />
        </ScrollReveal>

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="bg-border absolute inset-x-12 top-8 hidden h-px lg:block"
          />

          <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, index) => {
              const stepNumber = String(index + 1).padStart(2, "0");
              const stepTitle = pickLocalizedText(step.title_ar, step.title_en, locale);
              const stepDesc = pickLocalizedText(
                step.description_ar,
                step.description_en,
                locale
              );
              const isLast = index === steps.length - 1;

              return (
                <ScrollReveal
                  key={step.id}
                  delayIndex={Math.min(index + 1, 6)}
                  className="relative"
                >
                  <li className="relative flex gap-5 lg:flex-col lg:gap-6">
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="bg-border absolute start-7 top-16 bottom-[-2rem] w-px lg:hidden"
                      />
                    ) : null}

                    <div className="border-border-strong bg-surface-1 text-text relative z-10 flex size-14 shrink-0 items-center justify-center rounded-(--radius-md) border text-lg font-black tabular-nums lg:size-16 lg:text-xl">
                      {stepNumber}
                    </div>

                    <div className="space-y-2 pb-2 lg:pb-0">
                      <h3 className="text-h4 text-text font-bold">{stepTitle}</h3>
                      {stepDesc ? (
                        <p className="text-small text-text-muted leading-relaxed">
                          {stepDesc}
                        </p>
                      ) : null}
                    </div>
                  </li>
                </ScrollReveal>
              );
            })}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
