"use client";

import type gsapNamespace from "gsap";
import type ScrollTriggerNamespace from "gsap/ScrollTrigger";
import { MOTION_CONFIG } from "@/features/motion/config";

export interface MarqueeCleanup {
  destroy: () => void;
}

export interface MarqueeMotionOptions {
  enableVelocityBoost?: boolean;
}

export function setupMarqueeMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace,
  isRtl: boolean,
  options?: MarqueeMotionOptions
): MarqueeCleanup | null {
  const marqueeEl = root.querySelector<HTMLElement>("[data-motion='marquee']");
  const trackEl = marqueeEl?.querySelector<HTMLElement>("[data-motion='marquee-track']");
  const firstGroup = trackEl?.querySelector<HTMLElement>("[data-motion='marquee-group']");

  if (!marqueeEl || !trackEl || !firstGroup) {
    return null;
  }

  const enableVelocityBoost = options?.enableVelocityBoost ?? true;
  let xPercent = 0;
  let speedMultiplier = 1;
  let targetMultiplier = 1;
  let inView = false;

  const setXPercent = gsap.quickSetter(trackEl, "xPercent");
  const wrapLtr = gsap.utils.wrap(-50, 0);
  const wrapRtl = gsap.utils.wrap(0, 50);

  const st = ScrollTrigger.create({
    trigger: marqueeEl,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      inView = self.isActive;
    },
    onRefresh: (self) => {
      inView = self.isActive;
    },
    onUpdate: enableVelocityBoost
      ? (self) => {
          const absVel = Math.abs(self.getVelocity());
          const boost = absVel * MOTION_CONFIG.marquee.velocityBoostFactor;
          targetMultiplier = Math.min(
            MOTION_CONFIG.marquee.maxVelocityMultiplier,
            1 + boost / 100
          );
        }
      : undefined,
  });

  inView = st.isActive;

  const tick = (_time: number, deltaMs: number) => {
    if (!inView) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    const trackWidth = trackEl.scrollWidth || 1;
    const groupWidth = trackWidth / 2;
    if (groupWidth <= 0) return;

    speedMultiplier += (targetMultiplier - speedMultiplier) * 0.1;
    targetMultiplier += (1 - targetMultiplier) * 0.06;

    const pxStep = MOTION_CONFIG.marquee.basePixelsPerSecond * speedMultiplier * dt;
    const percentStep = (pxStep / trackWidth) * 100;

    if (isRtl) {
      xPercent = wrapRtl(xPercent + percentStep);
    } else {
      xPercent = wrapLtr(xPercent - percentStep);
    }

    setXPercent(xPercent);
  };

  gsap.ticker.add(tick);

  return {
    destroy: () => {
      gsap.ticker.remove(tick);
      st.kill();
      gsap.set(trackEl, { clearProps: "transform" });
    },
  };
}
