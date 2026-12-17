import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { buttonVariants } from "@/components/ui/button";
import { pickLocalizedText, type ProjectRecord } from "@/features/content/types";
import {
  ProjectShowcaseCard,
  type CoverImageAsset,
} from "@/features/home/components/ProjectShowcaseCard";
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

function resolveCoverImage(coverUrl: string | null | undefined): CoverImageAsset | null {
  const raw = (coverUrl ?? "").trim();
  if (!raw) return null;

  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return { src: raw, unoptimized: false };
  }

  const safeHttpUrl = sanitizeHttpUrl(raw);
  if (!safeHttpUrl) return null;

  const supabaseBase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseBase) {
    try {
      const configuredOrigin = new URL(supabaseBase);
      const parsedCover = new URL(safeHttpUrl);
      if (
        parsedCover.hostname === configuredOrigin.hostname &&
        parsedCover.pathname.startsWith("/storage/v1/object/public/")
      ) {
        return { src: safeHttpUrl, unoptimized: false };
      }
    } catch {
      // Fallback to unoptimized external URL below
    }
  }

  return { src: safeHttpUrl, unoptimized: true };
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
      className="border-border bg-surface-1/40 relative overflow-x-clip border-y"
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
            const coverImage = resolveCoverImage(project.cover_url);
            const projectTags = Array.isArray(project.tags) ? project.tags : [];

            return (
              <div key={project.id} data-motion="reveal-card" className="mt-12">
                <ProjectShowcaseCard
                  projectNumber="01"
                  projectTitle={projectTitle}
                  projectDesc={projectDesc}
                  featured={Boolean(project.featured)}
                  featuredLabel={labels.featured}
                  tags={projectTags}
                  liveUrl={safeLiveUrl}
                  viewLiveLabel={labels.viewLive}
                  coverImage={coverImage}
                  imageSizes="(max-width: 768px) 100vw, 896px"
                  className="mx-auto max-w-4xl"
                />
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
              const coverImage = resolveCoverImage(project.cover_url);
              const projectTags = Array.isArray(project.tags) ? project.tags : [];

              return (
                <div key={project.id} data-motion="reveal-card" className="h-full">
                  <ProjectShowcaseCard
                    projectNumber={projectNumber}
                    projectTitle={projectTitle}
                    projectDesc={projectDesc}
                    featured={Boolean(project.featured)}
                    featuredLabel={labels.featured}
                    tags={projectTags}
                    liveUrl={safeLiveUrl}
                    viewLiveLabel={labels.viewLive}
                    coverImage={coverImage}
                    imageSizes="(max-width: 768px) 100vw, 50vw"
                    className="h-full"
                  />
                </div>
              );
            })}
          </div>
        </Container>
      ) : (
        <div data-motion="projects-gallery" className="relative">
          <Container>
            <div
              data-motion="projects-heading-wrap"
              className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
            >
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
                const coverImage = resolveCoverImage(project.cover_url);
                const projectTags = Array.isArray(project.tags) ? project.tags : [];

                return (
                  <ProjectShowcaseCard
                    key={project.id}
                    isGalleryCard
                    projectNumber={projectNumber}
                    projectTitle={projectTitle}
                    projectDesc={projectDesc}
                    featured={Boolean(project.featured)}
                    featuredLabel={labels.featured}
                    tags={projectTags}
                    liveUrl={safeLiveUrl}
                    viewLiveLabel={labels.viewLive}
                    coverImage={coverImage}
                    imageSizes="(max-width: 768px) 86vw, (max-width: 1024px) 54vw, 640px"
                    className="w-[86vw] shrink-0 snap-start sm:w-[70vw] md:w-[54vw] lg:w-[36rem] xl:w-[40rem]"
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
