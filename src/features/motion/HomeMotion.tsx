"use client";

import {
  Component,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from "react";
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

class MotionErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error("Home motion engine failed cleanly:", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export function HomeMotion({ locale, children }: HomeMotionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const mode = useMotionMode();
  const [Engine, setEngine] = useState<EngineComponent | null>(null);

  useEffect(() => {
    if (mode === "none") {
      return;
    }

    let cancelled = false;
    void import("@/features/motion/HomeMotionEngine")
      .then((mod) => {
        if (!cancelled) {
          setEngine(() => mod.default);
        }
      })
      .catch(() => {
        // Keep static page content visible if the motion chunk fails to load
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  return (
    <main ref={rootRef}>
      {children}
      {mode !== "none" && Engine ? (
        <MotionErrorBoundary>
          <Engine scopeRef={rootRef} locale={locale} />
        </MotionErrorBoundary>
      ) : null}
    </main>
  );
}
