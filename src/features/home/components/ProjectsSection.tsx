import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { pickLocalizedText, type ProjectRecord } from "@/features/content/types";
import type { AppLocale } from "@/lib/i18n/routing";
import { sanitizeHttpUrl } from "@/lib/security/sanitize";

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
  const isGalleryMode = orderedProjects.length >= 3;
  const totalFormatted = String(orderedProjects.length).padStart(2, "0");

  return (
    <Section
      id="work"
      spacing="lg"
      className="border-border bg-surface-1/40 relative overflow-hidden border-y"
    >
      <div
        data-motion="parallax"
        data-parallax-speed="-85"
        aria-hidden="true"
        className="bg-accent-orange/8 pointer-events-none absolute -end-28 bottom-12 size-96 rounded-full blur-[130px]"
      />

      {orderedProjects.length === 0 ? (
        <Container className="relative">
          <SectionHeading label={label} title={title} description={activeSubtitle} />
          <div data-motion="reveal-card" className="mt-12">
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
          </div>
        </Container>
      ) : orderedProjects.length === 1 ? (
        <Container className="relative">
          <SectionHeading label={label} title={title} description={activeSubtitle} />
          {orderedProjects.map((project) => {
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
              <div key={project.id} data-motion="reveal-card" className="mt-12">
                <article className="card-liquid group grid overflow-hidden md:grid-cols-12">
                  <div className="bg-surface-2 border-border/70 relative aspect-[16/10] w-full overflow-hidden border-b md:col-span-7 md:border-e md:border-b-0">
                    {project.cover_url ? (
                      <Image
                        src={project.cover_url}
                        alt={projectTitle}
                        fill
                        sizes="(max-width: 768px) 100vw, 58vw"
                        className="object-cover transition-transform duration-500 ease-(--ease) group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    ) : (
                      <div className="text-text-faint flex h-full w-full items-center justify-center">
                        <Layers className="size-8" aria-hidden="true" />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="from-bg/60 via-bg/10 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
                    />
                    <span
                      dir="ltr"
                      className="bg-bg/75 border-border/80 font-display text-text/90 absolute start-4 top-4 rounded-(--radius-pill) border px-2.5 py-1 text-[11px] font-bold tracking-wider tabular-nums backdrop-blur-md"
                    >
                      01
                    </span>
                    {project.featured ? (
                      <div className="absolute end-4 top-4">
                        <Badge variant="popular" className="backdrop-blur-md">
                          {labels.featured}
                        </Badge>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-col p-6 sm:p-8 md:col-span-5">
                    <div className="space-y-3">
                      <h3 className="text-h3 text-text leading-snug font-bold">
                        {projectTitle}
                      </h3>
                      {projectDesc ? (
                        <p className="text-small text-text-muted line-clamp-4 leading-relaxed">
                          {projectDesc}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-auto space-y-4 pt-6">
                      {project.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-2" dir="ltr">
                          {project.tags.slice(0, 6).map((tag) => (
                            <Badge key={tag} variant="default">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      ) : null}

                      {safeLiveUrl ? (
                        <div className="border-border/80 border-t pt-4">
                          <a
                            href={safeLiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-small text-text group/cta inline-flex min-h-11 w-full items-center justify-between gap-3 font-semibold"
                          >
                            <span className="underline-offset-4 group-hover/cta:underline">
                              {labels.viewLive}
                            </span>
                            <span className="border-border bg-surface-2/70 group-hover/cta:border-text group-hover/cta:bg-text group-hover/cta:text-bg inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors">
                              <ArrowUpRight className="size-4" aria-hidden="true" />
                            </span>
                          </a>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </Container>
      ) : !isGalleryMode ? (
        <Container className="relative">
          <SectionHeading label={label} title={title} description={activeSubtitle} />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
            {orderedProjects.map((project, index) => {
              const projectNumber = String(index + 1).padStart(2, "0");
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
                <div key={project.id} data-motion="reveal-card" className="h-full">
                  <article className="card-liquid group flex h-full flex-col overflow-hidden">
                    <div className="bg-surface-2 border-border/70 relative aspect-[16/10] w-full overflow-hidden border-b">
                      {project.cover_url ? (
                        <Image
                          src={project.cover_url}
                          alt={projectTitle}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-500 ease-(--ease) group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      ) : (
                        <div className="text-text-faint flex h-full w-full items-center justify-center">
                          <Layers className="size-8" aria-hidden="true" />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="from-bg/60 via-bg/10 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
                      />
                      <span
                        dir="ltr"
                        className="bg-bg/75 border-border/80 font-display text-text/90 absolute start-4 top-4 rounded-(--radius-pill) border px-2.5 py-1 text-[11px] font-bold tracking-wider tabular-nums backdrop-blur-md"
                      >
                        {projectNumber}
                      </span>
                      {project.featured ? (
                        <div className="absolute end-4 top-4">
                          <Badge variant="popular" className="backdrop-blur-md">
                            {labels.featured}
                          </Badge>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <div className="space-y-2.5">
                        <h3 className="text-h3 text-text leading-snug font-bold">
                          {projectTitle}
                        </h3>

                        {projectDesc ? (
                          <p className="text-small text-text-muted line-clamp-3 leading-relaxed">
                            {projectDesc}
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-auto space-y-4 pt-6">
                        {project.tags.length > 0 ? (
                          <div className="flex flex-wrap gap-2" dir="ltr">
                            {project.tags.slice(0, 6).map((tag) => (
                              <Badge key={tag} variant="default">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        ) : null}

                        {safeLiveUrl ? (
                          <div className="border-border/80 border-t pt-4">
                            <a
                              href={safeLiveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-small text-text group/cta inline-flex min-h-11 w-full items-center justify-between gap-3 font-semibold"
                            >
                              <span className="underline-offset-4 group-hover/cta:underline">
                                {labels.viewLive}
                              </span>
                              <span className="border-border bg-surface-2/70 group-hover/cta:border-text group-hover/cta:bg-text group-hover/cta:text-bg inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors">
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                              </span>
                            </a>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </Container>
      ) : (
        <div data-motion="projects-gallery" className="relative">
          <Container>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading label={label} title={title} description={activeSubtitle} />

              <div className="flex shrink-0 flex-col items-start gap-2.5 sm:items-end">
                <span
                  data-motion="projects-counter"
                  dir="ltr"
                  className="font-display text-h4 text-text font-black tracking-tight tabular-nums"
                >
                  {`01 / ${totalFormatted}`}
                </span>
                <div
                  aria-hidden="true"
                  className="bg-border h-0.5 w-36 overflow-hidden rounded-full sm:w-44"
                >
                  <span
                    data-motion="projects-progress-bar"
                    className="bg-gradient-liquid block h-full w-full origin-left scale-x-0 will-change-transform rtl:origin-right"
                  />
                </div>
              </div>
            </div>
          </Container>

          <div
            data-motion="projects-viewport"
            className="mt-12 w-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden"
          >
            <div
              data-motion="projects-track"
              className="flex w-max flex-nowrap items-stretch gap-5 px-4 sm:gap-6 sm:px-6 lg:px-[max(1.5rem,calc((100vw-var(--container))/2+1.5rem))]"
            >
              {orderedProjects.map((project, index) => {
                const projectNumber = String(index + 1).padStart(2, "0");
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
                  <article
                    key={project.id}
                    data-motion="project-card"
                    className="card-liquid group flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden sm:w-[68vw] md:w-[46vw] lg:w-[33rem] xl:w-[35rem]"
                  >
                    <div className="bg-surface-2 border-border/70 relative aspect-[16/10] w-full overflow-hidden border-b">
                      <div
                        data-motion="project-image"
                        className="relative h-full w-full will-change-transform"
                      >
                        {project.cover_url ? (
                          <Image
                            src={project.cover_url}
                            alt={projectTitle}
                            fill
                            sizes="(max-width: 768px) 82vw, (max-width: 1024px) 46vw, 560px"
                            className="object-cover transition-transform duration-500 ease-(--ease) group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                          />
                        ) : (
                          <div className="text-text-faint flex h-full w-full items-center justify-center">
                            <Layers className="size-8" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div
                        aria-hidden="true"
                        className="from-bg/60 via-bg/10 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
                      />
                      <span
                        dir="ltr"
                        className="bg-bg/75 border-border/80 font-display text-text/90 absolute start-4 top-4 rounded-(--radius-pill) border px-2.5 py-1 text-[11px] font-bold tracking-wider tabular-nums backdrop-blur-md"
                      >
                        {projectNumber}
                      </span>
                      {project.featured ? (
                        <div className="absolute end-4 top-4">
                          <Badge variant="popular" className="backdrop-blur-md">
                            {labels.featured}
                          </Badge>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <div className="space-y-2.5">
                        <h3
                          data-motion="project-title"
                          className="text-h3 text-text leading-snug font-bold"
                        >
                          {projectTitle}
                        </h3>

                        {projectDesc ? (
                          <p className="text-small text-text-muted line-clamp-3 leading-relaxed">
                            {projectDesc}
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-auto space-y-4 pt-6">
                        {project.tags.length > 0 ? (
                          <div
                            data-motion="project-tags"
                            className="flex flex-wrap gap-2"
                            dir="ltr"
                          >
                            {project.tags.slice(0, 6).map((tag) => (
                              <Badge key={tag} variant="default">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        ) : null}

                        {safeLiveUrl ? (
                          <div className="border-border/80 border-t pt-4">
                            <a
                              href={safeLiveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-small text-text group/cta inline-flex min-h-11 w-full items-center justify-between gap-3 font-semibold"
                            >
                              <span className="underline-offset-4 group-hover/cta:underline">
                                {labels.viewLive}
                              </span>
                              <span className="border-border bg-surface-2/70 group-hover/cta:border-text group-hover/cta:bg-text group-hover/cta:text-bg inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors">
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                              </span>
                            </a>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
