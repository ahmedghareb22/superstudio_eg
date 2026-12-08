"use client";

import { useEffect, useRef } from "react";
import { createLiquidRenderer, type LiquidRenderer } from "../lib/liquid/renderer";

export function LiquidHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest<HTMLElement>("[data-hero]");
    const wordmarkEl = host?.querySelector<HTMLElement>("[data-hero-wordmark]");
    if (!canvas || !host || !wordmarkEl) return;

    let cancelled = false;
    let renderer: LiquidRenderer | null = null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fontFamily = getComputedStyle(wordmarkEl).fontFamily;

    async function init() {
      if (!canvas || !host) return;
      try {
        await Promise.race([
          (async () => {
            await document.fonts.load(`900 100px ${fontFamily}`);
            await document.fonts.ready;
          })(),
          new Promise<void>((resolve) => setTimeout(resolve, 700)),
        ]);
      } catch {
        // Proceed with system/loaded fallback if font probe throws.
      }
      if (cancelled) return;

      renderer = createLiquidRenderer({
        canvas,
        host,
        fontFamily,
        reducedMotion,
        onContextLost: () => {
          host.dataset.state = "fallback";
        },
      });

      if (!renderer) {
        host.dataset.state = "fallback";
        return;
      }

      host.dataset.state = "ready";
      void document.fonts.ready.then(() => {
        if (!cancelled) renderer?.redrawWordmark();
      });
    }

    void init();

    return () => {
      cancelled = true;
      renderer?.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="hero-canvas" />;
}
