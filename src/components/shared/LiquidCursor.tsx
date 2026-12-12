"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "summary",
  "select",
  "[role='button']",
  "[role='link']",
  "[role='tab']",
  "label[for]",
  "input[type='submit']",
  "input[type='button']",
  "input[type='checkbox']",
  "input[type='radio']",
  "[data-cursor='interactive']",
].join(", ");

const TEXT_INPUT_SELECTOR = [
  "input:not([type='submit']):not([type='button']):not([type='checkbox']):not([type='radio']):not([type='range'])",
  "textarea",
  "[contenteditable='true']",
].join(", ");

const ACTIVE_CLASS = "has-liquid-cursor";

export function LiquidCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const morphRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const core = coreRef.current;
    const aura = auraRef.current;
    const morph = morphRef.current;
    if (!root || !core || !aura || !morph) return;

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const isAllowed = () => pointerQuery.matches && !motionQuery.matches;

    let rafId: number | null = null;
    let hasMoved = false;
    let isVisible = false;
    let curX = -100;
    let curY = -100;
    let targetX = -100;
    let targetY = -100;
    let lastTime = 0;

    const setCursorEnabled = (enabled: boolean) => {
      document.documentElement.classList.toggle(ACTIVE_CLASS, enabled);
    };

    const setAttr = (name: string, active: boolean) => {
      if (active) {
        if (root.dataset[name] !== "true") {
          root.dataset[name] = "true";
        }
      } else if (name in root.dataset) {
        delete root.dataset[name];
      }
    };

    const syncTargetState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setAttr("hover", false);
        setAttr("text", false);
        setAttr("heroIdle", false);
        return;
      }

      const interactiveEl = target.closest(INTERACTIVE_SELECTOR);
      const textEl = interactiveEl ? null : target.closest(TEXT_INPUT_SELECTOR);
      const readyHero = target.closest("[data-hero][data-state='ready']");

      setAttr("hover", Boolean(interactiveEl));
      setAttr("text", Boolean(textEl));
      setAttr("heroIdle", Boolean(readyHero && !interactiveEl));
    };

    const renderFrame = (now: number) => {
      const dt = lastTime > 0 ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      const alpha = 1 - Math.exp(-20 * dt);
      curX += (targetX - curX) * alpha;
      curY += (targetY - curY) * alpha;

      const dx = targetX - curX;
      const dy = targetY - curY;
      const dist = Math.hypot(dx, dy);

      aura.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;

      // Subtle organic liquid elongation along direction of fast movement
      if (dist > 0.75) {
        const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        const stretch = Math.min(dist * 0.0045, 0.2);
        const sx = (1 + stretch).toFixed(3);
        const sy = (1 - stretch * 0.45).toFixed(3);
        morph.style.transform = `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${sx}, ${sy})`;
      } else {
        morph.style.transform = "translate(-50%, -50%)";
      }

      if (dist > 0.12) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        curX = targetX;
        curY = targetY;
        aura.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        morph.style.transform = "translate(-50%, -50%)";
        rafId = null;
        lastTime = 0;
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const hideCursor = () => {
      isVisible = false;
      setCursorEnabled(false);
      setAttr("visible", false);
      setAttr("hover", false);
      setAttr("text", false);
      setAttr("pressed", false);
      setAttr("heroIdle", false);
    };

    const syncEnvironment = () => {
      const allowed = isAllowed();
      setCursorEnabled(allowed && isVisible);
      if (!allowed) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        hideCursor();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isAllowed() || event.pointerType === "touch") return;

      targetX = event.clientX;
      targetY = event.clientY;

      // Instant 0ms positioning on the precision core dot
      core.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;

      if (!hasMoved) {
        hasMoved = true;
        curX = targetX;
        curY = targetY;
        aura.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
        morph.style.transform = "translate(-50%, -50%)";
      }

      if (!isVisible) {
        isVisible = true;
        setCursorEnabled(true);
        setAttr("visible", true);
      }

      syncTargetState(event.target);
      ensureLoop();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!isAllowed() || event.pointerType === "touch") return;
      setAttr("pressed", true);
      syncTargetState(event.target);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!isAllowed() || event.pointerType === "touch") return;
      setAttr("pressed", false);
    };

    const handleMouseOut = (event: MouseEvent) => {
      if (event.relatedTarget === null) {
        hideCursor();
      }
    };

    syncEnvironment();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });
    document.addEventListener("mouseout", handleMouseOut);
    window.addEventListener("blur", hideCursor);
    pointerQuery.addEventListener("change", syncEnvironment);
    motionQuery.addEventListener("change", syncEnvironment);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.removeEventListener("mouseout", handleMouseOut);
      window.removeEventListener("blur", hideCursor);
      pointerQuery.removeEventListener("change", syncEnvironment);
      motionQuery.removeEventListener("change", syncEnvironment);
      setCursorEnabled(false);
      hideCursor();
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="liquid-cursor-root">
      <div ref={auraRef} className="liquid-cursor-aura">
        <div ref={morphRef} className="liquid-cursor-morph">
          <div className="liquid-cursor-visual">
            <span className="liquid-cursor-plume" />
            <span className="liquid-cursor-ring" />
          </div>
          <span className="liquid-cursor-caret" />
        </div>
      </div>
      <div ref={coreRef} className="liquid-cursor-core">
        <span className="liquid-cursor-dot" />
      </div>
    </div>
  );
}
