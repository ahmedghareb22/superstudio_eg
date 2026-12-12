"use client";

import { useSyncExternalStore } from "react";
import { MOTION_CONFIG, type MotionMode } from "@/features/motion/config";

export const MATCH_MEDIA_QUERIES = {
  reducedMotion: MOTION_CONFIG.media.reducedMotion,
  fullDesktop: "(min-width: 768px) and (hover: hover) and (pointer: fine)",
  liteTouchOrNarrow: "(max-width: 767px), (hover: none), (pointer: coarse)",
} as const;

export function getMotionModeSnapshot(): MotionMode {
  if (typeof window === "undefined") {
    return "none";
  }

  if (window.matchMedia(MOTION_CONFIG.media.reducedMotion).matches) {
    return "none";
  }

  const isTouchDevice = window.matchMedia(MOTION_CONFIG.media.coarseOrTouch).matches;
  const isNarrowViewport = window.innerWidth < MOTION_CONFIG.breakpoints.desktopMinWidth;

  if (isTouchDevice || isNarrowViewport) {
    return "lite";
  }

  return "full";
}

function subscribeToMotionMode(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const queries = [
    window.matchMedia(MOTION_CONFIG.media.reducedMotion),
    window.matchMedia(MOTION_CONFIG.media.coarseOrTouch),
    window.matchMedia(MOTION_CONFIG.media.desktopMin),
  ];

  const handleChange = () => {
    onStoreChange();
  };

  for (const mq of queries) {
    mq.addEventListener("change", handleChange);
  }
  window.addEventListener("resize", handleChange, { passive: true });

  return () => {
    for (const mq of queries) {
      mq.removeEventListener("change", handleChange);
    }
    window.removeEventListener("resize", handleChange);
  };
}

export function useMotionMode(): MotionMode {
  return useSyncExternalStore(subscribeToMotionMode, getMotionModeSnapshot, () => "none");
}
