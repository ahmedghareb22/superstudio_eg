"use client";

import type { ComponentType, ReactNode, RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { useMotionMode } from "@/features/motion/useMotionMode";
import type { AppLocale } from "@/lib/i18n/routing";

export interface HomeMotionProps {
  locale: AppLocale;
  children: ReactNode;
}

type EngineComponent = ComponentType<{
  scopeRef: RefObject<HTMLElement | null>;
  locale: string;
}>;

export function HomeMotion({ locale, children }: HomeMotionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const mode = useMotionMode();
  const [Engine, setEngine] = useState<EngineComponent | null>(null);

  useEffect(() => {
    if (mode === "none") {
      return;
    }

    let cancelled = false;
    void import("@/features/motion/HomeMotionEngine").then((mod) => {
      if (!cancelled) {
        setEngine(() => mod.default);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  return (
    <main ref={rootRef}>
      {children}
      {mode !== "none" && Engine ? <Engine scopeRef={rootRef} locale={locale} /> : null}
    </main>
  );
}
