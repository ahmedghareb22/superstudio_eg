"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef, type RefObject } from "react";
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
gsap.registerPlugin(useGSAP);

export interface HomeMotionEngineProps {
  scopeRef: RefObject<HTMLElement | null>;
  locale: string;
}

export default function HomeMotionEngine({ scopeRef, locale }: HomeMotionEngineProps) {
  const countedPriceKeysRef = useRef<Set<string>>(new Set());

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;

      const isRtl =
        locale === "ar" || document.documentElement.dir.toLowerCase() === "rtl";

      const mm = gsap.matchMedia();

      mm.add(MATCH_MEDIA_QUERIES.fullDesktop, () => {
        const cleanups: Array<() => void> = [];

        setupHeroAndParallaxMotion(root, gsap);
        setupHeadingsMotion(root, gsap, ScrollTrigger, SplitText, isRtl);
        setupServicesMotion(root, gsap, ScrollTrigger);

        const cleanupPackages = setupPackagesMotion(
          root,
          gsap,
          ScrollTrigger,
          countedPriceKeysRef.current
        );
        cleanups.push(cleanupPackages);

        const cleanupProcess = setupProcessMotion(root, gsap, ScrollTrigger);
        cleanups.push(cleanupProcess);

        const marqueeCleanup = setupMarqueeMotion(root, gsap, ScrollTrigger, isRtl);
        if (marqueeCleanup) {
          cleanups.push(() => marqueeCleanup.destroy());
        }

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

        const cleanupFaqContact = setupFaqAndContactMotion(root, gsap, ScrollTrigger);
        cleanups.push(cleanupFaqContact);

        return () => {
          for (const fn of cleanups) {
            fn();
          }
        };
      });

      mm.add(MATCH_MEDIA_QUERIES.liteTouchOrNarrow, () => {
        const cleanupLite = setupLiteSectionReveals(root, gsap, ScrollTrigger);
        const marqueeCleanup = setupMarqueeMotion(root, gsap, ScrollTrigger, isRtl, {
          enableVelocityBoost: false,
        });
        const cleanupGallery = setupProjectsGalleryLite(root, gsap, ScrollTrigger);
        return () => {
          cleanupLite();
          marqueeCleanup?.destroy();
          cleanupGallery?.();
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef, dependencies: [locale], revertOnUpdate: true }
  );

  // Refresh ScrollTrigger after web fonts and images finish loading
  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return;

    let disposed = false;
    let refreshTimer = 0;

    const scheduleRefresh = () => {
      if (disposed) return;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      }, 60);
    };

    void document.fonts.ready.then(scheduleRefresh);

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
