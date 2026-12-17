export type MotionMode = "full" | "lite" | "none";

export const MOTION_CONFIG = {
  breakpoints: {
    desktopMinWidth: 768,
    lgMinWidth: 1024,
    headerScrollThreshold: 40,
  },
  media: {
    reducedMotion: "(prefers-reduced-motion: reduce)",
    coarseOrTouch: "(hover: none), (pointer: coarse)",
    desktopMin: "(min-width: 768px)",
  },
  durations: {
    fast: 0.25,
    base: 0.55,
    slow: 0.85,
    titleLine: 0.85,
    priceCounter: 0.65,
    magneticFollow: 0.22,
    magneticReturn: 0.45,
  },
  eases: {
    expoOut: "expo.out",
    power3Out: "power3.out",
    power2Out: "power2.out",
    none: "none",
  },
  stagger: {
    cards: 0.08,
    lines: 0.08,
    tabs: 0.06,
    tags: 0.05,
    faq: 0.06,
    fields: 0.05,
  },
  lenis: {
    duration: 1.1,
    easing: (t: number): number => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    respectReducedMotion: true,
  },
  hero: {
    wordmarkEndScale: 1.06,
    wordmarkEndOpacity: 0.12,
    overlayLiftY: -56,
    overlayEndOpacity: 0.15,
  },
  services: {
    enterY: 40,
    enterScale: 0.96,
    exitOpacity: 0.35,
    exitScale: 0.97,
  },
  packages: {
    enterY: 36,
    popularScale: 1.018,
    popularGlowOpacity: 0.14,
    tabEnterY: 20,
  },
  process: {
    mutedContentOpacity: 0.45,
  },
  projects: {
    minPinnedCount: 3,
    imageScaleStart: 1.03,
    imageShiftXPercent: 1.5,
    cardRevealY: 24,
    anticipatePin: 1,
  },
  marquee: {
    basePixelsPerSecond: 68,
    velocityBoostFactor: 0.085,
    maxVelocityMultiplier: 4.5,
  },
  magnetic: {
    maxOffsetPx: 8,
    pullRatio: 0.28,
  },
  footer: {
    wordmarkStartYPercent: 45,
    wordmarkStartOpacity: 0.15,
  },
  defaultHeaderHeight: 72,
  liteReveal: {
    y: 20,
    duration: 0.55,
  },
} as const;
