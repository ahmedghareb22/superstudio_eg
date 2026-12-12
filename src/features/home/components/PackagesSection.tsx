import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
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
      className="border-border bg-surface-1/40 relative overflow-hidden border-y"
    >
      <div
        data-motion="parallax"
        data-parallax-speed="90"
        aria-hidden="true"
        className="bg-accent-magenta/8 pointer-events-none absolute -start-28 top-1/3 size-112 rounded-full blur-[130px]"
      />
      <Container className="relative">
        <SectionHeading label={label} title={title} description={subtitle} />
        <PackagesTabs locale={locale} packages={packages} labels={labels} />
      </Container>
    </Section>
  );
}
