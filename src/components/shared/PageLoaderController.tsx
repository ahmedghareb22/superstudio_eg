"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { InkLoadingView } from "@/components/shared/InkLoadingView";
import { useSmoothScroll } from "@/features/motion/SmoothScrollProvider";
import { usePathname } from "@/lib/i18n/navigation";

type LoaderPhase = "initial" | "transition" | "idle";

export interface PageTransitionContextValue {
  startTransition: () => void;
  isLoading: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  startTransition: () => undefined,
  isLoading: false,
});

export function usePageTransition(): PageTransitionContextValue {
  return useContext(PageTransitionContext);
}

const INITIAL_MIN_HOLD_MS = 380;
const INITIAL_REDUCED_HOLD_MS = 80;
const INITIAL_MAX_WAIT_MS = 2800;
const INITIAL_EXIT_MS = 420;
const INITIAL_REDUCED_EXIT_MS = 100;

const TRANSITION_MIN_HOLD_MS = 140;
const TRANSITION_HERO_WAIT_MS = 950;
const TRANSITION_FAILSAFE_MS = 4200;
const TRANSITION_EXIT_MS = 260;

function isHeroReadyOrAbsent(): boolean {
  const heroEl = document.querySelector<HTMLElement>("[data-hero]");
  if (!heroEl) return true;
  const state = heroEl.dataset.state;
  return state === "ready" || state === "fallback";
}

function areEagerImagesSettled(): boolean {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>("img"));
  for (const img of images) {
    if (img.loading === "lazy") continue;
    const rect = img.getBoundingClientRect();
    if (rect.top > window.innerHeight * 1.25) continue;
    if (!img.complete) return false;
  }
  return true;
}

export interface PageLoaderControllerProps {
  children: ReactNode;
}

export function PageLoaderController({ children }: PageLoaderControllerProps) {
  const t = useTranslations("loading");
  const locale = useLocale();
  const pathname = usePathname();
  const routeKey = `${locale}:${pathname}`;

  const { pauseScroll, resumeScroll, refreshScroll } = useSmoothScroll();

  const [phase, setPhase] = useState<LoaderPhase>("initial");
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(12);

  const phaseRef = useRef<LoaderPhase>("initial");
  const routeKeyRef = useRef(routeKey);
  const transitionStartRouteRef = useRef<string | null>(null);
  const transitionStartedAtRef = useRef(0);
  const progressRef = useRef(12);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // 1. Initial Full-Load Orchestration (waits for fonts, window load, eager images & Hero WebGL)
  useEffect(() => {
    if (phase !== "initial") {
      return;
    }

    pauseScroll();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startTime = performance.now();
    const minHold = reducedMotion ? INITIAL_REDUCED_HOLD_MS : INITIAL_MIN_HOLD_MS;
    const exitDelay = reducedMotion ? INITIAL_REDUCED_EXIT_MS : INITIAL_EXIT_MS;

    let disposed = false;
    let finishing = false;
    let rafId = 0;
    let finishTimer = 0;
    let exitTimer = 0;
    let maxCapTimer = 0;

    let fontsReady = false;
    let windowLoaded = document.readyState === "complete";
    let heroReady = isHeroReadyOrAbsent();
    let imagesReady = areEagerImagesSettled();
    progressRef.current = 12;

    const triggerFinish = () => {
      if (disposed || finishing) return;
      finishing = true;
      progressRef.current = 100;
      setProgress(100);
      refreshScroll();

      finishTimer = window.setTimeout(
        () => {
          if (disposed) return;
          setExiting(true);
          resumeScroll();

          exitTimer = window.setTimeout(() => {
            if (disposed) return;
            setPhase("idle");
            setExiting(false);
          }, exitDelay);
        },
        reducedMotion ? 40 : 140
      );
    };

    // Wait for fonts
    void Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1800)),
    ]).then(() => {
      if (!disposed) {
        fontsReady = true;
      }
    });

    // Wait for window load
    const onWindowLoad = () => {
      windowLoaded = true;
      imagesReady = areEagerImagesSettled();
    };
    if (!windowLoaded) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    // Observe Hero WebGL readiness if hero exists on initial route
    let heroObserver: MutationObserver | null = null;
    const heroEl = document.querySelector<HTMLElement>("[data-hero]");
    if (heroEl && !heroReady) {
      heroObserver = new MutationObserver(() => {
        if (isHeroReadyOrAbsent()) {
          heroReady = true;
          heroObserver?.disconnect();
        }
      });
      heroObserver.observe(heroEl, {
        attributes: true,
        attributeFilter: ["data-state"],
      });
    }

    // Failsafe cap so network or WebGL hiccups never stall entry
    maxCapTimer = window.setTimeout(() => {
      fontsReady = true;
      windowLoaded = true;
      heroReady = true;
      imagesReady = true;
      triggerFinish();
    }, INITIAL_MAX_WAIT_MS);

    const tick = (now: number) => {
      if (disposed || finishing) return;

      if (!imagesReady && areEagerImagesSettled()) {
        imagesReady = true;
      }
      if (!heroReady && isHeroReadyOrAbsent()) {
        heroReady = true;
      }

      const elapsed = now - startTime;
      let target = 34;
      if (fontsReady) target = Math.max(target, 62);
      if (windowLoaded) target = Math.max(target, 78);
      if (imagesReady) target = Math.max(target, 86);
      if (heroReady) target = Math.max(target, 96);

      const allReady = fontsReady && windowLoaded && heroReady && imagesReady;
      if (allReady && elapsed >= minHold) {
        target = 100;
      }

      const step = reducedMotion
        ? 100
        : Math.max(0.45, (target - progressRef.current) * 0.14);
      progressRef.current = Math.min(target, progressRef.current + step);
      setProgress(progressRef.current);

      if (allReady && elapsed >= minHold && progressRef.current >= 99.4) {
        triggerFinish();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(maxCapTimer);
      window.removeEventListener("load", onWindowLoad);
      heroObserver?.disconnect();
      resumeScroll();
    };
  }, [phase, pauseScroll, refreshScroll, resumeScroll]);

  // 2. Programmatic starter for fast inter-page transitions
  const startTransition = useCallback(() => {
    if (phaseRef.current === "initial") return;
    transitionStartRouteRef.current = routeKeyRef.current;
    transitionStartedAtRef.current = performance.now();
    progressRef.current = 24;
    setExiting(false);
    setProgress(24);
    setPhase("transition");
  }, []);

  // 3. Intercept internal route link clicks (ignores same-page #hash anchors & external links)
  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.hasAttribute("download") || anchor.target === "_blank") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) return;
      if (
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      try {
        const destUrl = new URL(anchor.href, window.location.href);
        if (destUrl.origin !== window.location.origin) return;

        // Same route (only hash or identical path/query) -> smooth scroll handles it cleanly
        if (
          destUrl.pathname === window.location.pathname &&
          destUrl.search === window.location.search
        ) {
          return;
        }

        startTransition();
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [startTransition]);

  // 4. Complete inter-page transition once the new route mounts & settles
  useEffect(() => {
    const prevKey = routeKeyRef.current;
    routeKeyRef.current = routeKey;

    if (phase !== "transition") {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let finishing = false;
    let rafId = 0;
    let checkTimer = 0;
    let heroCapTimer = 0;
    let settleTimer = 0;
    let exitTimer = 0;
    let failsafeTimer = 0;
    let heroObserver: MutationObserver | null = null;

    const routeAlreadyArrived =
      prevKey !== routeKey ||
      (transitionStartRouteRef.current !== null &&
        transitionStartRouteRef.current !== routeKey);

    let arrived = routeAlreadyArrived;
    let heroSettled = false;

    const completeTransition = () => {
      if (disposed || finishing) return;
      finishing = true;
      progressRef.current = 100;
      setProgress(100);
      refreshScroll();

      settleTimer = window.setTimeout(
        () => {
          if (disposed) return;
          setExiting(true);

          exitTimer = window.setTimeout(
            () => {
              if (disposed) return;
              setPhase("idle");
              setExiting(false);
              transitionStartRouteRef.current = null;
            },
            reducedMotion ? 80 : TRANSITION_EXIT_MS
          );
        },
        reducedMotion ? 30 : 90
      );
    };

    // Advance progress monotonically toward destination readiness
    const tick = () => {
      if (disposed || finishing) return;
      const target = arrived && heroSettled ? 100 : arrived ? 94 : 84;
      const step = reducedMotion
        ? 100
        : Math.max(0.8, (target - progressRef.current) * 0.24);
      progressRef.current = Math.min(target, progressRef.current + step);
      setProgress(progressRef.current);

      if (arrived && heroSettled && progressRef.current >= 99) {
        completeTransition();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    // Failsafe so aborted navigations never lock the screen
    failsafeTimer = window.setTimeout(() => {
      arrived = true;
      heroSettled = true;
      completeTransition();
    }, TRANSITION_FAILSAFE_MS);

    if (routeAlreadyArrived) {
      arrived = true;
      const elapsed = performance.now() - transitionStartedAtRef.current;
      const remainingMinHold = Math.max(
        0,
        (reducedMotion ? 50 : TRANSITION_MIN_HOLD_MS) - elapsed
      );

      // Give Hero canvas (if returning to home) a short window to mount & paint
      const checkNewRouteReady = () => {
        if (disposed) return;
        if (isHeroReadyOrAbsent()) {
          heroSettled = true;
          return;
        }
        const heroEl = document.querySelector<HTMLElement>("[data-hero]");
        if (heroEl) {
          heroObserver = new MutationObserver(() => {
            if (isHeroReadyOrAbsent()) {
              heroSettled = true;
              heroObserver?.disconnect();
            }
          });
          heroObserver.observe(heroEl, {
            attributes: true,
            attributeFilter: ["data-state"],
          });
        }
        heroCapTimer = window.setTimeout(() => {
          heroSettled = true;
          heroObserver?.disconnect();
        }, TRANSITION_HERO_WAIT_MS);
      };

      checkTimer = window.setTimeout(checkNewRouteReady, remainingMinHold);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(checkTimer);
      window.clearTimeout(heroCapTimer);
      window.clearTimeout(settleTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(failsafeTimer);
      heroObserver?.disconnect();
    };
  }, [phase, routeKey, refreshScroll]);

  const contextValue = useMemo<PageTransitionContextValue>(
    () => ({
      startTransition,
      isLoading: phase !== "idle",
    }),
    [startTransition, phase]
  );

  const label =
    progress >= 100
      ? t("readyLabel")
      : phase === "initial"
        ? t("initialLabel")
        : t("transitionLabel");

  return (
    <PageTransitionContext.Provider value={contextValue}>
      {children}
      {phase !== "idle" ? (
        <InkLoadingView
          variant={phase}
          label={label}
          ariaLabel={t("ariaLabel")}
          progress={progress}
          exiting={exiting}
        />
      ) : null}
    </PageTransitionContext.Provider>
  );
}
