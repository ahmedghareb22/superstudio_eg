"use client";

import type gsapNamespace from "gsap";
import { MOTION_CONFIG } from "@/features/motion/config";

export function setupHeroAndParallaxMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace
): void {
  const heroSection = root.querySelector<HTMLElement>("[data-hero]");
  const heroStage = root.querySelector<HTMLElement>(
    "[data-motion='hero-wordmark-stage']"
  );
  const heroOverlay = root.querySelector<HTMLElement>("[data-motion='hero-overlay']");

  if (heroSection && heroStage) {
    gsap.fromTo(
      heroStage,
      { scale: 1, opacity: 1 },
      {
        scale: MOTION_CONFIG.hero.wordmarkEndScale,
        opacity: MOTION_CONFIG.hero.wordmarkEndOpacity,
        ease: MOTION_CONFIG.eases.none,
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      }
    );
  }

  if (heroSection && heroOverlay) {
    gsap.fromTo(
      heroOverlay,
      { y: 0, opacity: 1 },
      {
        y: MOTION_CONFIG.hero.overlayLiftY,
        opacity: MOTION_CONFIG.hero.overlayEndOpacity,
        ease: MOTION_CONFIG.eases.none,
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      }
    );
  }

  const orbs = Array.from(root.querySelectorAll<HTMLElement>("[data-motion='parallax']"));
  for (const orb of orbs) {
    const speedRaw = Number(orb.dataset.parallaxSpeed ?? "60");
    const speed = Number.isFinite(speedRaw) ? speedRaw : 60;
    const triggerEl = orb.closest("section") ?? orb;

    gsap.fromTo(
      orb,
      { y: -speed / 2 },
      {
        y: speed / 2,
        ease: MOTION_CONFIG.eases.none,
        scrollTrigger: {
          trigger: triggerEl,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      }
    );
  }
}
