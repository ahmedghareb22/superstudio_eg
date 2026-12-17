"use client";

import type Lenis from "lenis";
import { useLocale } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ScrollProgressBar } from "@/features/motion/ScrollProgressBar";
import { MOTION_CONFIG, type MotionMode } from "@/features/motion/config";
import { loadGsapBundle, type LoadedGsap } from "@/features/motion/gsap-setup";
import { MATCH_MEDIA_QUERIES, useMotionMode } from "@/features/motion/useMotionMode";
import { usePathname } from "@/lib/i18n/navigation";

export interface ScrollToOptionsInput {
  immediate?: boolean;
  offset?: number;
}

export interface SmoothScrollContextValue {
  mode: MotionMode;
  isPaused: boolean;
  scrollToTarget: (
    target: string | number | HTMLElement,
    options?: ScrollToOptionsInput
  ) => void;
  pauseScroll: () => void;
  resumeScroll: () => void;
  refreshScroll: () => void;
  getLenis: () => Lenis | null;
}

function getHeaderHeight(): number {
  const headerEl = document.querySelector<HTMLElement>("[data-site-header]");
  if (!headerEl) {
    return MOTION_CONFIG.defaultHeaderHeight;
  }
  const rect = headerEl.getBoundingClientRect();
  return rect.height > 0 ? Math.round(rect.height) : MOTION_CONFIG.defaultHeaderHeight;
}

function fallbackScrollTo(
  target: string | number | HTMLElement,
  mode: MotionMode,
  options?: ScrollToOptionsInput
): void {
  const behavior: ScrollBehavior =
    options?.immediate || mode === "none" ? "auto" : "smooth";

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior });
    return;
  }

  const el =
    typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;

  if (!el) return;

  const offset = options?.offset ?? -getHeaderHeight();
  const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top + offset);
  window.scrollTo({ top, behavior });
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  mode: "none",
  isPaused: false,
  scrollToTarget: (target, options) => {
    if (typeof window !== "undefined") {
      fallbackScrollTo(target, "none", options);
    }
  },
  pauseScroll: () => undefined,
  resumeScroll: () => undefined,
  refreshScroll: () => undefined,
  getLenis: () => null,
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

export interface SmoothScrollProviderProps {
  children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const mode = useMotionMode();
  const pathname = usePathname();
  const locale = useLocale();
  const [isPaused, setIsPaused] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const gsapBundleRef = useRef<LoadedGsap | null>(null);
  const isPausedRef = useRef(false);
  const prevRouteKeyRef = useRef<string | null>(null);

  const pauseScroll = useCallback(() => {
    isPausedRef.current = true;
    setIsPaused(true);
    lenisRef.current?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    isPausedRef.current = false;
    setIsPaused(false);
    lenisRef.current?.start();
  }, []);

  const refreshScroll = useCallback(() => {
    try {
      lenisRef.current?.resize();
      gsapBundleRef.current?.ScrollTrigger.refresh();
    } catch {
      // Ignore refresh errors so page remains interactive
    }
  }, []);

  const getLenis = useCallback(() => lenisRef.current, []);

  const scrollToTarget = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptionsInput) => {
      const lenis = lenisRef.current;
      const resolvedOffset =
        typeof options?.offset === "number" ? options.offset : -getHeaderHeight();

      if (lenis && mode === "full") {
        lenis.scrollTo(target, {
          offset: typeof target === "number" ? 0 : resolvedOffset,
          immediate: Boolean(options?.immediate),
          force: true,
        });
        return;
      }

      fallbackScrollTo(target, mode, {
        immediate: options?.immediate,
        offset: typeof target === "number" ? 0 : resolvedOffset,
      });
    },
    [mode]
  );

  // Ensure opening or reloading the public site starts at the top Hero (unless a hash anchor is targeted)
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash && window.scrollY > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    return () => {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    };
  }, []);

  // Header scroll state (>40px blur + hairline border) and hide-on-down/show-on-up
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let rafId = 0;

    const updateHeaderState = () => {
      rafId = 0;
      const header = document.querySelector<HTMLElement>("[data-site-header]");
      if (!header) return;

      const currentY = Math.max(0, window.scrollY);
      const isScrolled = currentY > MOTION_CONFIG.breakpoints.headerScrollThreshold;
      header.setAttribute("data-scrolled", isScrolled ? "true" : "false");

      if (mode === "none" || isPausedRef.current) {
        header.setAttribute("data-hidden", "false");
        lastScrollY = currentY;
        return;
      }

      const activeInsideHeader = Boolean(header.querySelector(":focus-visible"));
      const delta = currentY - lastScrollY;
      const minHideY =
        getHeaderHeight() + MOTION_CONFIG.breakpoints.headerScrollThreshold;

      if (activeInsideHeader || currentY <= minHideY) {
        header.setAttribute("data-hidden", "false");
      } else if (delta > 6) {
        header.setAttribute("data-hidden", "true");
      } else if (delta < -6) {
        header.setAttribute("data-hidden", "false");
      }

      lastScrollY = currentY;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateHeaderState);
      }
    };

    updateHeaderState();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [mode]);

  // Lazy-load Lenis & GSAP after hydration and wire layout-level scroll chrome
  useEffect(() => {
    if (mode === "none") {
      return;
    }

    let cancelled = false;
    let cleanupFns: Array<() => void> = [];

    const setup = async () => {
      try {
        const [{ default: LenisCtor }, bundle] = await Promise.all([
          mode === "full" ? import("lenis") : Promise.resolve({ default: null }),
          loadGsapBundle(),
        ]);

        if (cancelled) return;

        gsapBundleRef.current = bundle;
        const { gsap, ScrollTrigger } = bundle;
        ScrollTrigger.clearScrollMemory("manual");

        if (LenisCtor && mode === "full") {
          const lenis = new LenisCtor({
            duration: MOTION_CONFIG.lenis.duration,
            easing: MOTION_CONFIG.lenis.easing,
            smoothWheel: MOTION_CONFIG.lenis.smoothWheel,
            wheelMultiplier: MOTION_CONFIG.lenis.wheelMultiplier,
            autoRaf: false,
            respectReducedMotion: MOTION_CONFIG.lenis.respectReducedMotion,
          });

          lenisRef.current = lenis;
          if (isPausedRef.current) {
            lenis.stop();
          }

          const onLenisScroll = () => {
            ScrollTrigger.update();
          };
          lenis.on("scroll", onLenisScroll);

          const tick = (timeSeconds: number) => {
            lenis.raf(timeSeconds * 1000);
          };
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);

          cleanupFns.push(() => {
            gsap.ticker.remove(tick);
            lenis.off("scroll", onLenisScroll);
            lenis.destroy();
            if (lenisRef.current === lenis) {
              lenisRef.current = null;
            }
          });
        }

        if (window.location.hash) {
          const hashTarget = document.querySelector<HTMLElement>(window.location.hash);
          if (hashTarget) {
            const offset = -getHeaderHeight();
            if (lenisRef.current && mode === "full") {
              lenisRef.current.scrollTo(hashTarget, {
                offset,
                immediate: true,
                force: true,
              });
            } else {
              window.scrollTo({
                top: Math.max(
                  0,
                  window.scrollY + hashTarget.getBoundingClientRect().top + offset
                ),
                behavior: "auto",
              });
            }
          }
        }

        // Top progress bar & footer architectural wordmark via matchMedia
        const mm = gsap.matchMedia();

        const bindProgressBar = () => {
          const progressEl = document.querySelector<HTMLElement>(
            "[data-motion='scroll-progress']"
          );
          if (!progressEl) return;

          const setScaleX = gsap.quickSetter(progressEl, "scaleX");
          const st = ScrollTrigger.create({
            start: 0,
            end: "max",
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setScaleX(self.progress);
            },
          });
          setScaleX(st.progress);
        };

        mm.add(MATCH_MEDIA_QUERIES.fullDesktop, () => {
          try {
            bindProgressBar();

            const footerWrap = document.querySelector<HTMLElement>(
              "[data-motion='footer-wordmark-wrap']"
            );
            const footerWordmark = document.querySelector<HTMLElement>(
              "[data-motion='footer-wordmark']"
            );

            if (footerWrap && footerWordmark) {
              gsap.fromTo(
                footerWordmark,
                {
                  yPercent: MOTION_CONFIG.footer.wordmarkStartYPercent,
                  opacity: MOTION_CONFIG.footer.wordmarkStartOpacity,
                },
                {
                  yPercent: 0,
                  opacity: 1,
                  ease: MOTION_CONFIG.eases.none,
                  scrollTrigger: {
                    trigger: footerWrap,
                    start: "top bottom",
                    end: "bottom bottom",
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                }
              );
            }
          } catch {
            const footerWordmark = document.querySelector<HTMLElement>(
              "[data-motion='footer-wordmark']"
            );
            if (footerWordmark) {
              gsap.set(footerWordmark, { opacity: 1, yPercent: 0 });
            }
          }
        });

        mm.add(MATCH_MEDIA_QUERIES.liteTouchOrNarrow, () => {
          try {
            bindProgressBar();

            const footerWordmark = document.querySelector<HTMLElement>(
              "[data-motion='footer-wordmark']"
            );
            if (footerWordmark) {
              gsap.from(footerWordmark, {
                opacity: 0,
                y: MOTION_CONFIG.liteReveal.y,
                duration: MOTION_CONFIG.liteReveal.duration,
                ease: MOTION_CONFIG.eases.power3Out,
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: footerWordmark,
                  start: "top 95%",
                  once: true,
                },
              });
            }
          } catch {
            const footerWordmark = document.querySelector<HTMLElement>(
              "[data-motion='footer-wordmark']"
            );
            if (footerWordmark) {
              gsap.set(footerWordmark, { opacity: 1, clearProps: "transform" });
            }
          }
        });

        cleanupFns.push(() => {
          mm.revert();
        });

        const handleRefresh = () => {
          if (!cancelled) {
            try {
              lenisRef.current?.resize();
              ScrollTrigger.refresh();
            } catch {
              // Ignore ScrollTrigger refresh errors
            }
          }
        };

        void document.fonts.ready.then(handleRefresh).catch(() => undefined);
        if (document.readyState !== "complete") {
          window.addEventListener("load", handleRefresh, { once: true });
          cleanupFns.push(() => window.removeEventListener("load", handleRefresh));
        }

        handleRefresh();
      } catch {
        // Fallback silently to native scrolling if smooth scroll initialization fails
      }
    };

    void setup();

    return () => {
      cancelled = true;
      for (const fn of cleanupFns) {
        fn();
      }
      cleanupFns = [];
    };
  }, [mode]);

  // Immediate scroll to top + ScrollTrigger.refresh() on route or locale change
  useEffect(() => {
    const routeKey = `${locale}:${pathname}`;
    if (prevRouteKeyRef.current === null) {
      prevRouteKeyRef.current = routeKey;
      return;
    }

    if (prevRouteKeyRef.current === routeKey) {
      return;
    }

    prevRouteKeyRef.current = routeKey;

    if (lenisRef.current && mode === "full") {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    const frame = window.requestAnimationFrame(() => {
      refreshScroll();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [locale, pathname, mode, refreshScroll]);

  const contextValue = useMemo<SmoothScrollContextValue>(
    () => ({
      mode,
      isPaused,
      scrollToTarget,
      pauseScroll,
      resumeScroll,
      refreshScroll,
      getLenis,
    }),
    [mode, isPaused, scrollToTarget, pauseScroll, resumeScroll, refreshScroll, getLenis]
  );

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      {mode !== "none" ? <ScrollProgressBar /> : null}
      {children}
    </SmoothScrollContext.Provider>
  );
}
