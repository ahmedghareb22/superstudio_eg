"use client";

import { ArrowUpRight, Layers, X } from "lucide-react";
import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface CoverImageAsset {
  src: string;
  unoptimized: boolean;
}

export interface ProjectShowcaseCardProps {
  projectNumber: string;
  projectTitle: string;
  projectDesc: string;
  featured: boolean;
  featuredLabel: string;
  tags: readonly string[];
  liveUrl: string | null;
  viewLiveLabel: string;
  coverImage: CoverImageAsset | null;
  imageSizes: string;
  className?: string;
  isGalleryCard?: boolean;
}

function ProjectCoverMedia({
  coverImage,
  alt,
  sizes,
}: {
  coverImage: CoverImageAsset | null;
  alt: string;
  sizes: string;
}) {
  if (!coverImage) {
    return (
      <div className="text-text-faint flex h-full w-full items-center justify-center">
        <Layers className="size-10" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={coverImage.src}
      alt={alt}
      fill
      unoptimized={coverImage.unoptimized}
      sizes={sizes}
      className="object-cover object-center transition-transform duration-500 ease-(--ease) group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
    />
  );
}

export function ProjectShowcaseCard({
  projectNumber,
  projectTitle,
  projectDesc,
  featured,
  featuredLabel,
  tags,
  liveUrl,
  viewLiveLabel,
  coverImage,
  imageSizes,
  className,
  isGalleryCard = false,
}: ProjectShowcaseCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDownOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const visibleTags = tags.slice(0, 5);

  return (
    <article
      ref={cardRef}
      data-motion={isGalleryCard ? "project-card" : undefined}
      data-open={isOpen ? "true" : undefined}
      className={cn(
        "card-liquid group relative aspect-[4/3] w-full overflow-hidden select-none sm:aspect-[16/10]",
        className
      )}
    >
      {/* Clipped inner visual container so blurred backdrop and parallax transforms never bleed past card borders */}
      <div className="bg-surface-2 absolute inset-0 overflow-hidden rounded-[inherit] [clip-path:inset(0_round_calc(var(--radius-lg)-1px))]">
        <div
          data-motion={isGalleryCard ? "project-image" : undefined}
          className="relative h-full w-full will-change-transform"
        >
          <ProjectCoverMedia
            coverImage={coverImage}
            alt={projectTitle}
            sizes={imageSizes}
          />
        </div>
      </div>

      {/* Light bottom-only gradient behind the title so the image fills the card edge-to-edge */}
      <div
        aria-hidden="true"
        className="from-bg/85 via-bg/20 pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-t to-transparent transition-opacity duration-300 ease-(--ease) group-focus-within:opacity-0 group-hover:opacity-0 group-data-[open=true]:opacity-0"
      />

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 transition-opacity duration-300 ease-(--ease) group-focus-within:opacity-0 group-hover:opacity-0 group-data-[open=true]:opacity-0 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              dir="ltr"
              aria-hidden="true"
              className="text-text/90 font-display text-2xl leading-none font-black tabular-nums drop-shadow-[0_2px_10px_rgb(0_0_0/0.75)] sm:text-3xl"
            >
              {projectNumber}
            </span>
            {featured ? (
              <span className="text-text/90 text-xs font-semibold tracking-wide drop-shadow-[0_2px_8px_rgb(0_0_0/0.8)]">
                {featuredLabel}
              </span>
            ) : null}
          </div>

          {liveUrl ? (
            <div
              aria-hidden="true"
              className="border-border bg-surface-2/80 text-text flex size-10 shrink-0 items-center justify-center rounded-(--radius-md) border backdrop-blur-md transition-transform duration-300 ease-(--ease) group-hover:scale-105 sm:size-11"
            >
              <ArrowUpRight className="size-4 transition-transform duration-300 ease-(--ease) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-5" />
            </div>
          ) : null}
        </div>

        <div className="flex items-end justify-between gap-4">
          <h3
            data-motion={isGalleryCard ? "project-title" : undefined}
            className="text-h3 text-text leading-snug font-bold drop-shadow-[0_2px_10px_rgb(0_0_0/0.65)]"
          >
            {projectTitle}
          </h3>
        </div>
      </div>

      {/* Accessible trigger layer for touch tap and keyboard focus */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={projectTitle}
        onClick={() => setIsOpen((prev) => !prev)}
        className="absolute inset-0 z-10 cursor-pointer rounded-[inherit] bg-transparent group-hover:pointer-events-none group-data-[open=true]:pointer-events-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--accent-blue)"
      />

      {/* Full details overlay revealed smoothly on hover, focus-within, or touch tap */}
      <div className="bg-bg/90 pointer-events-none absolute inset-0 z-20 flex [scrollbar-width:none] flex-col justify-between gap-3 overflow-y-auto rounded-[inherit] p-4 opacity-0 backdrop-blur-md transition-opacity duration-300 ease-(--ease) group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 group-data-[open=true]:pointer-events-auto group-data-[open=true]:opacity-100 sm:gap-4 sm:p-7 [&::-webkit-scrollbar]:hidden">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              dir="ltr"
              className="text-text-faint font-display text-2xl leading-none font-black tabular-nums sm:text-3xl"
            >
              {projectNumber}
            </span>
            {featured ? (
              <span className="text-text-muted text-xs font-semibold tracking-wide">
                {featuredLabel}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {liveUrl ? (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${viewLiveLabel} — ${projectTitle}`}
                className="group/topcta border-border bg-surface-2 text-text hover:border-text hover:bg-text hover:text-bg flex size-9 shrink-0 items-center justify-center rounded-(--radius-md) border transition-all duration-200 ease-(--ease) hover:scale-105 active:scale-95 sm:size-11"
              >
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 ease-(--ease) group-hover/topcta:translate-x-0.5 group-hover/topcta:-translate-y-0.5 sm:size-5"
                  aria-hidden="true"
                />
              </a>
            ) : null}

            {isOpen ? (
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
                className="border-border bg-surface-2 text-text hover:border-border-strong flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-(--radius-md) border transition-colors sm:size-11"
              >
                <X className="size-4 sm:size-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-auto space-y-2 sm:space-y-3">
          <h3 className="text-h3 text-text leading-snug font-bold">{projectTitle}</h3>

          {projectDesc ? (
            <p className="text-small sm:text-body text-text-muted line-clamp-2 leading-relaxed sm:line-clamp-3">
              {projectDesc}
            </p>
          ) : null}

          {visibleTags.length > 0 ? (
            <div
              data-motion={isGalleryCard ? "project-tags" : undefined}
              dir="ltr"
              className="text-text-muted/90 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium"
            >
              {visibleTags.map((tag, idx) => (
                <Fragment key={tag}>
                  {idx > 0 ? <span aria-hidden="true">·</span> : null}
                  <span>{tag}</span>
                </Fragment>
              ))}
            </div>
          ) : null}

          {liveUrl ? (
            <div className="border-border/80 border-t pt-3">
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-small text-text group/cta inline-flex min-h-10 w-full items-center justify-between gap-3 font-semibold"
              >
                <span className="underline-offset-4 group-hover/cta:underline">
                  {viewLiveLabel}
                </span>
                <span className="border-border bg-surface-2/80 group-hover/cta:border-text group-hover/cta:bg-text group-hover/cta:text-bg inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ease-(--ease) group-hover/cta:scale-105">
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 ease-(--ease) group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
