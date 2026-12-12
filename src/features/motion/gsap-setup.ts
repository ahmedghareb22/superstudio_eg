"use client";

import type gsapNamespace from "gsap";
import type ScrollTriggerNamespace from "gsap/ScrollTrigger";
import type SplitTextNamespace from "gsap/SplitText";

export interface LoadedGsap {
  gsap: typeof gsapNamespace;
  ScrollTrigger: typeof ScrollTriggerNamespace;
  SplitText: typeof SplitTextNamespace;
}

let isConfigured = false;
let bundlePromise: Promise<LoadedGsap> | null = null;

export function registerGsapPluginsOnce(
  gsapInstance: typeof gsapNamespace,
  ScrollTriggerPlugin: typeof ScrollTriggerNamespace,
  SplitTextPlugin: typeof SplitTextNamespace
): void {
  if (isConfigured) return;
  gsapInstance.registerPlugin(ScrollTriggerPlugin, SplitTextPlugin);
  ScrollTriggerPlugin.config({ ignoreMobileResize: true });
  ScrollTriggerPlugin.clearScrollMemory("manual");
  isConfigured = true;
}

export function loadGsapBundle(): Promise<LoadedGsap> {
  if (!bundlePromise) {
    bundlePromise = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
    ]).then(([gsapMod, stMod, splitMod]) => {
      const gsapInstance = gsapMod.gsap ?? gsapMod.default;
      const ScrollTriggerPlugin = stMod.ScrollTrigger ?? stMod.default;
      const SplitTextPlugin = splitMod.SplitText ?? splitMod.default;

      registerGsapPluginsOnce(gsapInstance, ScrollTriggerPlugin, SplitTextPlugin);

      return {
        gsap: gsapInstance,
        ScrollTrigger: ScrollTriggerPlugin,
        SplitText: SplitTextPlugin,
      };
    });
  }

  return bundlePromise;
}
