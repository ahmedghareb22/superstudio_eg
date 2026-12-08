"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface HeaderShellProps {
  children: ReactNode;
}

export function HeaderShell({ children }: HeaderShellProps) {
  const { scrollY } = useScroll();
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const nextScrolled = latest > 24;
    if (nextScrolled !== isScrolled) {
      setIsScrolled(nextScrolled);
    }
  });

  return (
    <header
      className={cn(
        "z-sticky bg-surface/95 sticky top-0 w-full border-b backdrop-blur-sm",
        prefersReducedMotion ? "" : "transition-shadow duration-200",
        isScrolled ? "border-border shadow-sm" : "border-border/60"
      )}
    >
      <div
        className={cn(
          prefersReducedMotion ? "" : "transition-[padding] duration-200",
          isScrolled ? "py-2.5" : "py-4"
        )}
      >
        {children}
      </div>
    </header>
  );
}
