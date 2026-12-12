"use client";

import type { MouseEvent, ReactNode } from "react";
import { useSmoothScroll } from "@/features/motion/SmoothScrollProvider";
import { Link, usePathname } from "@/lib/i18n/navigation";

export interface SectionAnchorLinkProps {
  href: string;
  className?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}

function extractHashTarget(href: string): string | null {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) return null;
  const id = href.slice(hashIndex + 1).trim();
  return id.length > 0 ? id : null;
}

export function SectionAnchorLink({
  href,
  className,
  onClick,
  children,
}: SectionAnchorLinkProps) {
  const { scrollToTarget } = useSmoothScroll();
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (href === "/" && pathname === "/") {
      event.preventDefault();

      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
      }

      scrollToTarget(0);
      return;
    }

    const targetId = extractHashTarget(href);
    if (!targetId) {
      return;
    }

    const targetElement = document.getElementById(targetId);
    if (!targetElement) {
      return;
    }

    event.preventDefault();

    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }

    scrollToTarget(targetElement);
  };

  return (
    <Link href={href} prefetch={false} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
