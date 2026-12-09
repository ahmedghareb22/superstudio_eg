import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { pickLocalizedText, type ProjectRecord } from "@/features/content/types";
import type { AppLocale } from "@/lib/i18n/routing";
import { sanitizeHttpUrl } from "@/lib/security/sanitize";
import { cn } from "@/lib/utils";

export interface ProjectsSectionProps {
  locale: AppLocale;
  label: string;
  title: string;
  subtitle: string;
  emptySubtitle: string;
  projects: readonly ProjectRecord[];
  labels: {
    featured: string;
    viewLive: string;
    comingSoonTitle: string;
    comingSoonBody: string;
    comingSoonCta: string;
  };
}

export function ProjectsSection({
  locale,
  label,
  title,
  subtitle,
  emptySubtitle,
  projects,
  labels,
}: ProjectsSectionProps) {
  const orderedProjects = [...projects].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order
  );
  const activeSubtitle = orderedProjects.length === 0 ? emptySubtitle : subtitle;

  return (
    <Section id="work" spacing="lg" className="border-border bg-surface-1/40 border-y">
      <Container>
        <ScrollReveal>
          <SectionHeading label={label} title={title} description={activeSubtitle} />
        </ScrollReveal>

        {orderedProjects.length === 0 ? (
          <ScrollReveal delayIndex={1} className="mt-12">
            <div className="card-liquid flex flex-col items-start justify-between gap-6 p-8 sm:p-10 md:flex-row md:items-center">
              <div className="max-w-2xl space-y-2.5">
                <h3 className="text-h3 text-text font-bold">{labels.comingSoonTitle}</h3>
                <p className="text-body text-text-muted leading-relaxed">
                  {labels.comingSoonBody}
                </p>
              </div>
              <SectionAnchorLink
                href="/#contact"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                <span>{labels.comingSoonCta}</span>
                <ArrowRight
                  className="size-4 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
              </SectionAnchorLink>
            </div>
          </ScrollReveal>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {orderedProjects.map((project, index) => {
              const isLeadBento = index === 0;
              const bentoSpanClass =
                orderedProjects.length === 1
                  ? "md:col-span-2 lg:col-span-3"
                  : isLeadBento
                    ? "md:col-span-2 lg:col-span-2"
                    : "";

              const projectTitle =
                pickLocalizedText(project.title_ar, project.title_en, locale) ||
                project.slug;
              const projectDesc = pickLocalizedText(
                project.description_ar,
                project.description_en,
                locale
              );
              const safeLiveUrl = project.live_url
                ? sanitizeHttpUrl(project.live_url)
                : null;

              return (
                <ScrollReveal
                  key={project.id}
                  delayIndex={Math.min(index + 1, 6)}
                  className={cn("h-full", bentoSpanClass)}
                >
                  <article className="card-liquid group flex h-full flex-col overflow-hidden">
                    <div
                      className={cn(
                        "bg-surface-2 relative w-full overflow-hidden",
                        isLeadBento && orderedProjects.length > 1
                          ? "aspect-[16/9] lg:aspect-[16/9]"
                          : "aspect-[16/10]"
                      )}
                    >
                      {project.cover_url ? (
                        <Image
                          src={project.cover_url}
                          alt={projectTitle}
                          fill
                          sizes={
                            isLeadBento
                              ? "(max-width: 1024px) 100vw, 66vw"
                              : "(max-width: 768px) 100vw, 33vw"
                          }
                          className="object-cover transition-transform duration-500 ease-(--ease) group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      ) : (
                        <div className="text-text-faint flex h-full w-full items-center justify-center">
                          <Layers className="size-8" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-7">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-h3 text-text font-bold">{projectTitle}</h3>
                          {project.featured ? (
                            <Badge variant="popular">{labels.featured}</Badge>
                          ) : null}
                        </div>

                        {projectDesc ? (
                          <p className="text-small text-text-muted line-clamp-3 leading-relaxed">
                            {projectDesc}
                          </p>
                        ) : null}

                        {project.tags.length > 0 ? (
                          <div className="flex flex-wrap gap-2 pt-1" dir="ltr">
                            {project.tags.slice(0, 6).map((tag) => (
                              <Badge key={tag} variant="default">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      {safeLiveUrl ? (
                        <div className="border-border border-t pt-4">
                          <a
                            href={safeLiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-small text-text inline-flex min-h-11 items-center gap-1.5 font-medium underline-offset-4 hover:underline"
                          >
                            <span>{labels.viewLive}</span>
                            <ArrowUpRight
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      ) : null}
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </Container>
    </Section>
  );
}
