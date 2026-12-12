"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSmoothScroll } from "@/features/motion/SmoothScrollProvider";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { cn } from "@/lib/utils";

const BRAND_LOGO_SRC = "/assets/aistudio/super_studio_transparent_cropped_5e437fc2.png";
const emptySubscribe = () => () => undefined;

export interface MobileNavLink {
  label: string;
  href: string;
}

export interface MobileMenuProps {
  brandName: string;
  links: readonly MobileNavLink[];
  ctaLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
  switchLanguageLabel: string;
  switchLanguageAriaLabel: string;
  isRtl: boolean;
}

export function MobileMenu(props: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const dialogId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const prevOverflowRef = useRef<{ html: string; body: string } | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  const unlockBackgroundScroll = useCallback(() => {
    const saved = prevOverflowRef.current;
    if (saved) {
      document.documentElement.style.overflow = saved.html;
      document.body.style.overflow = saved.body;
      prevOverflowRef.current = null;
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    resumeScroll();
  }, [resumeScroll]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    prevOverflowRef.current = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    };
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    pauseScroll();

    return () => {
      unlockBackgroundScroll();
    };
  }, [isOpen, pauseScroll, unlockBackgroundScroll]);

  const closeMenu = useCallback(() => {
    unlockBackgroundScroll();
    setIsOpen(false);
    triggerRef.current?.focus();
  }, [unlockBackgroundScroll]);

  const closeForNavigation = useCallback(() => {
    unlockBackgroundScroll();
    setIsOpen(false);
  }, [unlockBackgroundScroll]);

  useFocusTrap(isOpen, drawerRef, triggerRef, closeMenu);
  const hiddenX = props.isRtl ? "-100%" : "100%";

  const drawerOverlay = (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-(--z-drawer) overscroll-contain">
          <motion.div
            aria-hidden="true"
            onClick={closeMenu}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-bg/85 fixed inset-0 backdrop-blur-sm"
          />
          <motion.div
            id={dialogId}
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={props.brandName}
            initial={prefersReducedMotion ? false : { x: hiddenX }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: hiddenX }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
            className="border-border bg-surface-1 fixed inset-y-0 end-0 flex w-80 max-w-[85vw] flex-col justify-between overflow-y-auto overscroll-contain border-s p-6 shadow-2xl"
          >
            <div>
              <div className="border-border flex items-center justify-between gap-4 border-b pb-4">
                <SectionAnchorLink
                  href="/"
                  onClick={closeForNavigation}
                  className="focus-visible:ring-accent-blue inline-flex shrink-0 items-center rounded-(--radius-sm) focus-visible:ring-2 focus-visible:outline-none"
                >
                  <Image
                    src={BRAND_LOGO_SRC}
                    alt={props.brandName}
                    width={1341}
                    height={696}
                    className="h-9 w-auto object-contain"
                  />
                </SectionAnchorLink>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={props.closeMenuLabel}
                  onClick={closeMenu}
                >
                  <X className="size-5" aria-hidden="true" />
                </Button>
              </div>

              <nav aria-label={props.brandName} className="mt-6 flex flex-col gap-1">
                {props.links.map((item) => (
                  <SectionAnchorLink
                    key={item.href}
                    href={item.href}
                    onClick={closeForNavigation}
                    className="text-body text-text hover:bg-surface-2 inline-flex min-h-11 items-center rounded-[12px] px-3 font-medium transition-colors"
                  >
                    {item.label}
                  </SectionAnchorLink>
                ))}
              </nav>
            </div>

            <div className="border-border flex flex-col gap-4 border-t pt-5">
              <div className="flex items-center justify-start">
                <LanguageSwitcher
                  label={props.switchLanguageLabel}
                  ariaLabel={props.switchLanguageAriaLabel}
                />
              </div>
              <SectionAnchorLink
                href="/#contact"
                onClick={closeForNavigation}
                className={cn(
                  buttonVariants({ variant: "primary", size: "md" }),
                  "w-full"
                )}
              >
                <span>{props.ctaLabel}</span>
                <ArrowRight
                  className="size-4 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
              </SectionAnchorLink>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <div className="md:hidden">
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        aria-label={props.openMenuLabel}
        aria-expanded={isOpen}
        aria-controls={dialogId}
        onClick={() => setIsOpen(true)}
      >
        <Menu className="size-5" aria-hidden="true" />
      </Button>

      {isClient ? createPortal(drawerOverlay, document.body) : null}
    </div>
  );
}
