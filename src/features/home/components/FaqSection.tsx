import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { pickLocalizedText, type FaqRecord } from "@/features/content/types";
import { FaqAccordion } from "@/features/home/components/FaqAccordion";
import type { AppLocale } from "@/lib/i18n/routing";

export interface FaqSectionProps {
  locale: AppLocale;
  label: string;
  title: string;
  subtitle: string;
  faqs: readonly FaqRecord[];
}

export function FaqSection({ locale, label, title, subtitle, faqs }: FaqSectionProps) {
  const items = faqs.map((faq) => ({
    id: faq.id,
    question: pickLocalizedText(faq.question_ar, faq.question_en, locale),
    answer: pickLocalizedText(faq.answer_ar, faq.answer_en, locale),
  }));

  return (
    <Section id="faq" spacing="lg">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <ScrollReveal className="lg:col-span-5">
            <SectionHeading label={label} title={title} description={subtitle} />
          </ScrollReveal>

          <ScrollReveal delayIndex={1} className="lg:col-span-7">
            <FaqAccordion items={items} />
          </ScrollReveal>
        </div>
      </Container>
    </Section>
  );
}
