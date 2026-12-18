"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { registerGsapPluginsOnce } from "@/features/motion/gsap-setup";
import { setupHeroAndParallaxMotion } from "@/features/motion/home/heroAndParallaxMotion";
import { setupMarqueeMotion } from "@/features/motion/home/marqueeMotion";
import {
  setupProjectsGalleryFull,
  setupProjectsGalleryLite,
} from "@/features/motion/home/projectsGalleryMotion";
import {
  setupFaqAndContactMotion,
  setupHeadingsMotion,
  setupLiteSectionReveals,
  setupPackagesMotion,
  setupProcessMotion,
  setupServicesMotion,
} from "@/features/motion/home/sectionsMotion";
import { MATCH_MEDIA_QUERIES } from "@/features/motion/useMotionMode";

registerGsapPluginsOnce(gsap, ScrollTrigger, SplitText);

export interface HomeMotionEngineProps {
  scopeRef: RefObject<HTMLElement | null>;
  locale: string;
}

function restoreTargetsVisible(root: HTMLElement, selectors: string[]): void {
  try {
    const targets = Array.from(root.querySelectorAll<HTMLElement>(selectors.join(", ")));
    if (targets.length > 0) {
      gsap.set(targets, {
        opacity: 1,
        clearProps: "transform,scale",
      });
    }
  } catch {
    // Keep DOM intact even if GSAP fails
  }
}

function safeRun(label: string, fn: () => void, onError?: () => void): void {
  try {
    fn();
  } catch (err) {
    console.error(`Home motion setup failed (${label}):`, err);
    onError?.();
  }
}

export default function HomeMotionEngine({ scopeRef, locale }: HomeMotionEngineProps) {
  const countedPriceKeysRef = useRef<Set<string>>(new Set());

  useLayoutEffect(() => {
    const root = scopeRef.current;
    if (!root || !root.isConnected) return;

    const isRtl = locale === "ar" || document.documentElement.dir.toLowerCase() === "rtl";

    const mm = gsap.matchMedia(root);

    mm.add(MATCH_MEDIA_QUERIES.fullDesktop, () => {
      const cleanups: Array<() => void> = [];

      safeRun(
        "hero",
        () => setupHeroAndParallaxMotion(root, gsap),
        () =>
          restoreTargetsVisible(root, [
            "[data-motion='hero-wordmark-stage']",
            "[data-motion='hero-overlay']",
            "[data-motion='parallax']",
          ])
      );

      safeRun(
        "headings",
        () => setupHeadingsMotion(root, gsap, ScrollTrigger, SplitText, isRtl),
        () =>
          restoreTargetsVisible(root, [
            "[data-motion='reveal-label']",
            "[data-motion='reveal-subtitle']",
            "[data-motion='reveal-title']",
            "[data-motion='cta-title']",
          ])
      );

      safeRun(
        "services",
        () => setupServicesMotion(root, gsap, ScrollTrigger),
        () =>
          restoreTargetsVisible(root, [
            "[data-motion='service-card']",
            "[data-motion='service-card-exit']",
          ])
      );

      safeRun(
        "packages",
        () => {
          const cleanupPackages = setupPackagesMotion(
            root,
            gsap,
            ScrollTrigger,
            countedPriceKeysRef.current
          );
          cleanups.push(cleanupPackages);
        },
        () => restoreTargetsVisible(root, ["[data-motion='package-card']"])
      );

      safeRun(
        "process",
        () => {
          const cleanupProcess = setupProcessMotion(root, gsap, ScrollTrigger);
          cleanups.push(cleanupProcess);
        },
        () =>
          restoreTargetsVisible(root, [
            "[data-motion='process-step']",
            "[data-motion='process-step-content']",
          ])
      );

      safeRun(
        "marquee",
        () => {
          const marqueeCleanup = setupMarqueeMotion(root, gsap, ScrollTrigger, isRtl);
          if (marqueeCleanup) {
            cleanups.push(() => marqueeCleanup.destroy());
          }
        },
        () => restoreTargetsVisible(root, ["[data-motion='marquee-track']"])
      );

      safeRun(
        "projects-full",
        () => {
          const galleryCleanup = setupProjectsGalleryFull(
            root,
            gsap,
            ScrollTrigger,
            SplitText,
            isRtl
          );
          if (galleryCleanup) {
            cleanups.push(galleryCleanup);
          }
        },
        () => {
          const gallery = root.querySelector<HTMLElement>(
            "[data-motion='projects-gallery']"
          );
          gallery?.removeAttribute("data-gallery-pinned");
          restoreTargetsVisible(root, [
            "#work [data-motion='reveal-card']",
            "[data-motion='project-card']",
            "[data-motion='project-title']",
            "[data-motion='project-tags'] > *",
            "[data-motion='project-image']",
          ]);
        }
      );

      safeRun(
        "faq-contact",
        () => {
          const cleanupFaqContact = setupFaqAndContactMotion(root, gsap, ScrollTrigger);
          cleanups.push(cleanupFaqContact);
        },
        () =>
          restoreTargetsVisible(root, [
            "[data-motion='faq-item']",
            "[data-motion='form-field']",
            "[data-motion='magnetic']",
          ])
      );

      try {
        ScrollTrigger.sort();
      } catch {
        // Ignore ScrollTrigger sort errors
      }

      return () => {
        for (const fn of cleanups) {
          try {
            fn();
          } catch {
            // Ignore cleanup errors during teardown
          }
        }
      };
    });

    mm.add(MATCH_MEDIA_QUERIES.liteTouchOrNarrow, () => {
      const cleanups: Array<() => void> = [];

      safeRun(
        "lite-reveals",
        () => {
          cleanups.push(setupLiteSectionReveals(root, gsap, ScrollTrigger));
        },
        () =>
          restoreTargetsVisible(root, [
            "[data-motion='reveal-label']",
            "[data-motion='reveal-title']",
            "[data-motion='cta-title']",
            "[data-motion='reveal-subtitle']",
            "[data-motion='service-card']",
            "[data-motion='package-card']",
            "[data-motion='process-step']",
            "[data-motion='faq-item']",
            "[data-motion='form-field']",
          ])
      );

      safeRun(
        "marquee-lite",
        () => {
          const marqueeCleanup = setupMarqueeMotion(root, gsap, ScrollTrigger, isRtl, {
            enableVelocityBoost: false,
          });
          if (marqueeCleanup) {
            cleanups.push(() => marqueeCleanup.destroy());
          }
        },
        () => restoreTargetsVisible(root, ["[data-motion='marquee-track']"])
      );

      safeRun(
        "projects-lite",
        () => {
          const cleanupGallery = setupProjectsGalleryLite(root, gsap, ScrollTrigger);
          if (cleanupGallery) {
            cleanups.push(cleanupGallery);
          }
        },
        () => restoreTargetsVisible(root, ["#work [data-motion='reveal-card']"])
      );

      return () => {
        for (const fn of cleanups) {
          try {
            fn();
          } catch {
            // Ignore cleanup errors during teardown
          }
        }
      };
    });

    return () => {
      try {
        mm.revert();
      } catch {
        // Ignore matchMedia revert errors during teardown
      }
    };
  }, [scopeRef, locale]);

  // Refresh ScrollTrigger after web fonts and images finish loading
  useEffect(() => {
    const root = scopeRef.current;
    if (!root || !root.isConnected) return;

    let disposed = false;
    let refreshTimer = 0;

    const scheduleRefresh = () => {
      if (disposed) return;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        if (!disposed) {
          try {
            ScrollTrigger.refresh();
          } catch {
            // Ignore ScrollTrigger refresh errors
          }
        }
      }, 60);
    };

    void document.fonts.ready.then(scheduleRefresh).catch(() => undefined);

    const images = Array.from(root.querySelectorAll("img"));
    const onImgLoad = () => scheduleRefresh();
    for (const img of images) {
      if (!img.complete) {
        img.addEventListener("load", onImgLoad, { once: true });
        img.addEventListener("error", onImgLoad, { once: true });
      }
    }

    if (document.readyState !== "complete") {
      window.addEventListener("load", scheduleRefresh, { once: true });
    }

    scheduleRefresh();

    return () => {
      disposed = true;
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", scheduleRefresh);
      for (const img of images) {
        img.removeEventListener("load", onImgLoad);
        img.removeEventListener("error", onImgLoad);
      }
    };
  }, [scopeRef, locale]);

  return null;
}
