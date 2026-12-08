import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PackageRecord } from "@/features/content/types";
import {
  PackagesTabs,
  type PackagesTabsLabels,
} from "@/features/home/components/PackagesTabs";
import type { AppLocale } from "@/lib/i18n/routing";

export interface PackagesSectionProps {
  locale: AppLocale;
  label: string;
  title: string;
  subtitle: string;
  packages: readonly PackageRecord[];
  labels: PackagesTabsLabels;
}

export function PackagesSection({
  locale,
  label,
  title,
  subtitle,
  packages,
  labels,
}: PackagesSectionProps) {
  return (
    <Section
      id="packages"
      spacing="lg"
      className="border-border bg-surface-1/40 border-y"
    >
      <Container>
        <ScrollReveal>
          <SectionHeading label={label} title={title} description={subtitle} />
        </ScrollReveal>

        <ScrollReveal delayIndex={1}>
          <PackagesTabs locale={locale} packages={packages} labels={labels} />
        </ScrollReveal>
      </Container>
    </Section>
  );
}
