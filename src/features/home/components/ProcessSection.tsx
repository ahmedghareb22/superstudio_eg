import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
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
    <Section id="process" spacing="lg" className="relative overflow-hidden">
      <Container className="relative">
        <SectionHeading label={label} title={title} description={subtitle} />

        <div data-motion="process-section" className="relative mt-14">
          <div
            aria-hidden="true"
            className="bg-border absolute inset-x-12 top-8 hidden h-px overflow-hidden lg:block"
          >
            <span
              data-motion="process-line-horizontal"
              className="bg-gradient-liquid block h-full w-full origin-left scale-x-0 rtl:origin-right"
            />
          </div>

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
                <li
                  key={step.id}
                  data-motion="process-step"
                  className="relative flex gap-5 lg:flex-col lg:gap-6"
                >
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="bg-border absolute start-7 top-16 bottom-[-2rem] w-px overflow-hidden lg:hidden"
                    >
                      <span
                        data-motion="process-line-vertical"
                        className="bg-gradient-liquid block h-full w-full origin-top scale-y-0"
                      />
                    </span>
                  ) : null}

                  <div
                    data-motion="process-step-num"
                    className="border-border-strong bg-surface-1 relative z-10 flex size-14 shrink-0 items-center justify-center rounded-(--radius-md) border text-lg font-black tabular-nums transition-[border-color,box-shadow] duration-300 lg:size-16 lg:text-xl"
                  >
                    <span data-motion="process-step-num-text" className="text-text">
                      {stepNumber}
                    </span>
                  </div>

                  <div
                    data-motion="process-step-content"
                    className="space-y-2 pb-2 lg:pb-0"
                  >
                    <h3 className="text-h4 text-text font-bold">{stepTitle}</h3>
                    {stepDesc ? (
                      <p className="text-small text-text-muted leading-relaxed">
                        {stepDesc}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
