"use client";

import type gsapNamespace from "gsap";
import type ScrollTriggerNamespace from "gsap/ScrollTrigger";
import type SplitTextNamespace from "gsap/SplitText";
import { MOTION_CONFIG } from "@/features/motion/config";

function formatCounter(current: number, total: number): string {
  const cur = String(Math.max(1, Math.min(current, total))).padStart(2, "0");
  const tot = String(total).padStart(2, "0");
  return `${cur} / ${tot}`;
}

export function setupProjectsGalleryFull(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace,
  SplitText: typeof SplitTextNamespace,
  isRtl: boolean
): (() => void) | undefined {
  // Small lists (0 coming-soon or 1-2 projects): bidirectional reveal on scroll, no pinning
  const smallCards = Array.from(
    root.querySelectorAll<HTMLElement>("#work [data-motion='reveal-card']")
  );
  smallCards.forEach((card, idx) => {
    const threshold = window.innerHeight * 0.88;
    if (card.getBoundingClientRect().top > threshold) {
      gsap.set(card, { y: 42, opacity: 0, scale: 0.96 });
    }

    ScrollTrigger.create({
      trigger: card,
      start: "top 88%",
      end: "bottom 8%",
      invalidateOnRefresh: true,
      onEnter: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: MOTION_CONFIG.durations.slow,
          delay: (idx % 2) * MOTION_CONFIG.stagger.cards,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(card, { clearProps: "transform" });
          },
        });
      },
      onLeave: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: -18,
          opacity: 0.28,
          scale: 0.97,
          duration: MOTION_CONFIG.durations.fast + 0.15,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
      onEnterBack: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: MOTION_CONFIG.durations.base + 0.15,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(card, { clearProps: "transform" });
          },
        });
      },
      onLeaveBack: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: 42,
          opacity: 0,
          scale: 0.96,
          duration: MOTION_CONFIG.durations.fast + 0.15,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
    });
  });

  const galleryRoot = root.querySelector<HTMLElement>("[data-motion='projects-gallery']");
  if (!galleryRoot) {
    return undefined;
  }

  const viewport = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-viewport']"
  );
  const track = galleryRoot.querySelector<HTMLElement>("[data-motion='projects-track']");
  const counterEl = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-counter']"
  );
  const progressBar = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-progress-bar']"
  );
  const cards = Array.from(
    galleryRoot.querySelectorAll<HTMLElement>("[data-motion='project-card']")
  );

  if (!viewport || !track || cards.length < MOTION_CONFIG.projects.minPinnedCount) {
    return undefined;
  }

  galleryRoot.setAttribute("data-gallery-pinned", "true");

  const createNumericSetter = (
    target: HTMLElement | null,
    prop: string
  ): ((v: number) => void) | null => {
    if (!target) return null;
    const setter = gsap.quickSetter(target, prop);
    return (value: number) => {
      setter(value);
    };
  };

  const headerWrap = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-heading-wrap']"
  );

  const syncPinnedLayoutMetrics = () => {
    const vh = Math.max(
      480,
      window.innerHeight || document.documentElement.clientHeight || 800
    );
    const vw = Math.max(
      320,
      window.innerWidth || document.documentElement.clientWidth || 1280
    );
    const rootStyles = getComputedStyle(document.documentElement);
    const headerHeight =
      parseFloat(rootStyles.getPropertyValue("--header-height")) ||
      MOTION_CONFIG.defaultHeaderHeight;

    const preferredWidth = vw >= 1280 ? 640 : vw >= 1024 ? 576 : Math.round(vw * 0.54);
    galleryRoot.style.setProperty("--gallery-card-w", `${preferredWidth}px`);

    const galleryStyles = getComputedStyle(galleryRoot);
    const viewportStyles = getComputedStyle(viewport);
    const padTop = parseFloat(galleryStyles.paddingTop) || headerHeight + 12;
    const padBottom = parseFloat(galleryStyles.paddingBottom) || 20;
    const vpMarginTop = parseFloat(viewportStyles.marginTop) || 24;
    const headingHeight = headerWrap?.getBoundingClientRect().height ?? 130;

    const maxCardHeight = Math.max(
      240,
      vh - padTop - padBottom - headingHeight - vpMarginTop - 16
    );

    const measureTallest = () =>
      cards.reduce((max, card) => Math.max(max, card.offsetHeight), 0);

    const initialTallest = measureTallest();
    if (initialTallest <= maxCardHeight) {
      return;
    }

    const minWidth = Math.min(340, preferredWidth);
    const fittedWidth = Math.max(
      minWidth,
      Math.min(preferredWidth, Math.floor(maxCardHeight * 1.6))
    );
    galleryRoot.style.setProperty("--gallery-card-w", `${fittedWidth}px`);
  };

  syncPinnedLayoutMetrics();
  ScrollTrigger.addEventListener("refreshInit", syncPinnedLayoutMetrics);

  const getTravelDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const getScrollDuration = () => {
    const dist = getTravelDistance();
    if (dist <= 0) return 1;
    const minPerCard = Math.round((window.innerHeight || 800) * 0.55);
    return Math.max(Math.round(dist * 1.25), cards.length * minPerCard);
  };
  const setProgressScaleX = createNumericSetter(progressBar, "scaleX");

  interface CardVisualController {
    card: HTMLElement;
    revealed: boolean;
    reveal: () => void;
    setImgScale: ((v: number) => void) | null;
    setImgX: ((v: number) => void) | null;
  }

  const splitInstances: SplitTextNamespace[] = [];

  const cardControllers: CardVisualController[] = cards.map((card) => {
    const imgWrap = card.querySelector<HTMLElement>("[data-motion='project-image']");
    const titleEl = card.querySelector<HTMLElement>("[data-motion='project-title']");

    if (imgWrap) {
      gsap.set(imgWrap, {
        scale: MOTION_CONFIG.projects.imageScaleStart,
        xPercent: isRtl
          ? -MOTION_CONFIG.projects.imageShiftXPercent
          : MOTION_CONFIG.projects.imageShiftXPercent,
      });
    }

    let revealed = false;
    let currentLines: Element[] = [];
    let splitInstance: SplitTextNamespace | null = null;

    if (titleEl) {
      try {
        splitInstance = SplitText.create(titleEl, {
          type: "lines,words",
          mask: "lines",
          tag: "span",
          linesClass: "split-line",
          wordsClass: "split-word",
          autoSplit: true,
          onSplit(self) {
            try {
              const lines = Array.isArray(self.lines) ? self.lines : [];
              currentLines = lines;
              if (lines.length === 0) return;
              gsap.set(lines, { yPercent: revealed ? 0 : 110 });
            } catch {
              currentLines = [];
              gsap.set(titleEl, { opacity: 1, clearProps: "transform" });
            }
          },
        });
        if (splitInstance) {
          splitInstances.push(splitInstance);
        }
      } catch {
        splitInstance = null;
        currentLines = [];
        gsap.set(titleEl, { opacity: 1, clearProps: "transform" });
      }
    }

    const controller: CardVisualController = {
      card,
      revealed: false,
      setImgScale: createNumericSetter(imgWrap, "scale"),
      setImgX: createNumericSetter(imgWrap, "xPercent"),
      reveal: () => {
        if (revealed) return;
        revealed = true;
        controller.revealed = true;

        const lines =
          currentLines.length > 0 ? currentLines : (splitInstance?.lines ?? []);
        if (lines.length > 0) {
          gsap.to(lines, {
            yPercent: 0,
            duration: MOTION_CONFIG.durations.base,
            stagger: MOTION_CONFIG.stagger.lines,
            ease: MOTION_CONFIG.eases.expoOut,
          });
        }
      },
    };

    return controller;
  });

  let galleryEntered = false;
  const updateGalleryState = (progress: number) => {
    const activeIndex = Math.min(
      cards.length - 1,
      Math.max(0, Math.round(progress * (cards.length - 1)))
    );

    if (counterEl) {
      counterEl.textContent = formatCounter(activeIndex + 1, cards.length);
    }

    if (setProgressScaleX) {
      const minSegment = 1 / cards.length;
      const mappedScale = minSegment + progress * (1 - minSegment);
      setProgressScaleX(Math.min(1, Math.max(minSegment, mappedScale)));
    }

    const vpRect = viewport.getBoundingClientRect();
    const vpWidth = Math.max(1, vpRect.width);

    for (const ctrl of cardControllers) {
      const rect = ctrl.card.getBoundingClientRect();
      const visibleLeft = Math.max(rect.left, vpRect.left);
      const visibleRight = Math.min(rect.right, vpRect.right);
      const isVisible = visibleRight - visibleLeft > Math.min(60, rect.width * 0.18);

      if (galleryEntered && isVisible && !ctrl.revealed) {
        ctrl.reveal();
      }

      if (ctrl.setImgScale && ctrl.setImgX) {
        const cardCenter = rect.left + rect.width / 2;
        const norm = (cardCenter - vpRect.left) / vpWidth;
        const directional = isRtl ? 1 - norm : norm;
        const clamped = Math.max(0, Math.min(1, directional));

        const scale =
          MOTION_CONFIG.projects.imageScaleStart -
          (MOTION_CONFIG.projects.imageScaleStart - 1) *
            (1 - Math.abs(clamped - 0.5) * 0.8);
        const shiftRange = MOTION_CONFIG.projects.imageShiftXPercent;
        const shift = isRtl
          ? -shiftRange + clamped * shiftRange * 2
          : shiftRange - clamped * shiftRange * 2;

        ctrl.setImgScale(Math.max(1, scale));
        ctrl.setImgX(shift);
      }
    }
  };

  gsap.to(track, {
    x: () => {
      const dist = getTravelDistance();
      return isRtl ? dist : -dist;
    },
    ease: MOTION_CONFIG.eases.none,
    scrollTrigger: {
      trigger: galleryRoot,
      start: "top top",
      end: () => `+=${Math.max(1, getScrollDuration())}`,
      pin: true,
      scrub: 0.75,
      anticipatePin: MOTION_CONFIG.projects.anticipatePin,
      refreshPriority: 1,
      invalidateOnRefresh: true,
      onEnter: () => {
        galleryEntered = true;
        updateGalleryState(0);
      },
      onEnterBack: () => {
        galleryEntered = true;
        updateGalleryState(1);
      },
      onRefresh: (self) => {
        updateGalleryState(self.progress);
      },
      onUpdate: (self) => {
        updateGalleryState(self.progress);
      },
    },
  });

  // Trigger initial visible cards when the gallery approaches the viewport
  if (galleryRoot.getBoundingClientRect().top <= window.innerHeight * 0.85) {
    galleryEntered = true;
  }

  ScrollTrigger.create({
    trigger: galleryRoot,
    start: "top 80%",
    once: true,
    onEnter: () => {
      galleryEntered = true;
      updateGalleryState(0);
    },
  });

  updateGalleryState(0);

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", syncPinnedLayoutMetrics);
    galleryRoot.removeAttribute("data-gallery-pinned");
    galleryRoot.style.removeProperty("--gallery-card-w");
    for (const instance of splitInstances) {
      try {
        instance.revert();
      } catch {
        // Ignore already-reverted SplitText instance
      }
    }
  };
}

export function setupProjectsGalleryLite(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace
): (() => void) | undefined {
  const smallCards = Array.from(
    root.querySelectorAll<HTMLElement>("#work [data-motion='reveal-card']")
  );
  smallCards.forEach((card, idx) => {
    const threshold = window.innerHeight * 0.9;
    if (card.getBoundingClientRect().top > threshold) {
      gsap.set(card, { y: MOTION_CONFIG.liteReveal.y, opacity: 0 });
    }

    ScrollTrigger.create({
      trigger: card,
      start: "top 90%",
      end: "bottom 6%",
      invalidateOnRefresh: true,
      onEnter: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: 0,
          opacity: 1,
          duration: MOTION_CONFIG.liteReveal.duration,
          delay: (idx % 2) * MOTION_CONFIG.stagger.cards,
          ease: MOTION_CONFIG.eases.power3Out,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(card, { clearProps: "transform" });
          },
        });
      },
      onLeave: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: -12,
          opacity: 0.25,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
      onEnterBack: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: 0,
          opacity: 1,
          duration: MOTION_CONFIG.liteReveal.duration,
          ease: MOTION_CONFIG.eases.power3Out,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(card, { clearProps: "transform" });
          },
        });
      },
      onLeaveBack: () => {
        gsap.killTweensOf(card);
        gsap.to(card, {
          y: MOTION_CONFIG.liteReveal.y,
          opacity: 0,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
    });
  });

  const galleryRoot = root.querySelector<HTMLElement>("[data-motion='projects-gallery']");
  if (!galleryRoot) {
    return undefined;
  }

  const viewport = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-viewport']"
  );
  const counterEl = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-counter']"
  );
  const progressBar = galleryRoot.querySelector<HTMLElement>(
    "[data-motion='projects-progress-bar']"
  );
  const cards = Array.from(
    galleryRoot.querySelectorAll<HTMLElement>("[data-motion='project-card']")
  );

  if (!viewport || cards.length < MOTION_CONFIG.projects.minPinnedCount) {
    return undefined;
  }

  const syncMobileSwipeProgress = () => {
    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const ratio = Math.min(1, Math.max(0, Math.abs(viewport.scrollLeft) / maxScroll));
    const idx = Math.min(cards.length - 1, Math.round(ratio * (cards.length - 1)));

    if (counterEl) {
      counterEl.textContent = formatCounter(idx + 1, cards.length);
    }
    if (progressBar) {
      const minSegment = 1 / cards.length;
      const scaleVal = minSegment + ratio * (1 - minSegment);
      progressBar.style.transform = `scaleX(${Math.min(1, scaleVal)})`;
    }
  };

  syncMobileSwipeProgress();
  viewport.addEventListener("scroll", syncMobileSwipeProgress, { passive: true });

  return () => {
    viewport.removeEventListener("scroll", syncMobileSwipeProgress);
    if (progressBar) {
      progressBar.style.transform = "";
    }
  };
}
