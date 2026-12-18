"use client";

import type gsapNamespace from "gsap";
import type ScrollTriggerNamespace from "gsap/ScrollTrigger";
import type SplitTextNamespace from "gsap/SplitText";
import { MOTION_CONFIG } from "@/features/motion/config";
import { formatPrice } from "@/lib/format";
import type { AppLocale } from "@/lib/i18n/routing";

function isBelowThreshold(el: Element, viewportRatio = 0.88): boolean {
  return el.getBoundingClientRect().top > window.innerHeight * viewportRatio;
}

function animatePackageCardPrice(
  priceEl: HTMLElement,
  countedKeys: Set<string>,
  gsap: typeof gsapNamespace,
  activeRestores: Set<() => void>
): void {
  const pkgKey = priceEl.dataset.pkgKey ?? "";
  const rawPrice = Number(priceEl.dataset.price ?? "0");
  const locale: AppLocale = priceEl.dataset.locale === "en" ? "en" : "ar";

  if (!pkgKey || !Number.isFinite(rawPrice) || rawPrice <= 0) {
    return;
  }

  const finalFormatted = formatPrice(rawPrice, locale);

  if (countedKeys.has(pkgKey)) {
    priceEl.textContent = finalFormatted;
    return;
  }

  const tracker = { value: 0 };
  let settled = false;

  const restoreFinal = () => {
    if (!settled) {
      settled = true;
      tween.kill();
      priceEl.textContent = finalFormatted;
    }
    activeRestores.delete(restoreFinal);
  };

  const tween = gsap.to(tracker, {
    value: rawPrice,
    duration: MOTION_CONFIG.durations.priceCounter,
    ease: MOTION_CONFIG.eases.power3Out,
    onUpdate: () => {
      if (!settled) {
        priceEl.textContent = formatPrice(Math.round(tracker.value), locale);
      }
    },
    onComplete: () => {
      settled = true;
      countedKeys.add(pkgKey);
      priceEl.textContent = finalFormatted;
      activeRestores.delete(restoreFinal);
    },
  });

  activeRestores.add(restoreFinal);
}

export function setupHeadingsMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace,
  SplitText: typeof SplitTextNamespace,
  isRtl: boolean
): void {
  const labels = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='reveal-label']")
  );
  const labelStartX = isRtl ? 24 : -24;

  for (const label of labels) {
    const showLabel = (delay = 0) => {
      gsap.killTweensOf(label);
      gsap.to(label, {
        opacity: 1,
        x: 0,
        y: 0,
        duration: MOTION_CONFIG.durations.base,
        delay,
        ease: MOTION_CONFIG.eases.expoOut,
        overwrite: "auto",
      });
    };

    const hideLabelAbove = () => {
      gsap.killTweensOf(label);
      gsap.to(label, {
        opacity: 0,
        y: -12,
        duration: MOTION_CONFIG.durations.fast + 0.1,
        ease: MOTION_CONFIG.eases.power2Out,
        overwrite: "auto",
      });
    };

    const hideLabelBelow = () => {
      gsap.killTweensOf(label);
      gsap.to(label, {
        opacity: 0,
        x: labelStartX,
        y: 0,
        duration: MOTION_CONFIG.durations.fast + 0.1,
        ease: MOTION_CONFIG.eases.power2Out,
        overwrite: "auto",
      });
    };

    if (isBelowThreshold(label, 0.9)) {
      gsap.set(label, { opacity: 0, x: labelStartX });
    }

    ScrollTrigger.create({
      trigger: label,
      start: "top 90%",
      end: "bottom 6%",
      invalidateOnRefresh: true,
      onEnter: () => showLabel(),
      onLeave: hideLabelAbove,
      onEnterBack: () => showLabel(),
      onLeaveBack: hideLabelBelow,
      onRefresh: (self) => {
        if (self.isActive) {
          gsap.killTweensOf(label);
          gsap.set(label, { opacity: 1, x: 0, y: 0 });
        } else if (self.progress >= 1) {
          gsap.killTweensOf(label);
          gsap.set(label, { opacity: 0, x: 0, y: -12 });
        } else if (self.progress <= 0) {
          gsap.killTweensOf(label);
          gsap.set(label, { opacity: 0, x: labelStartX, y: 0 });
        }
      },
    });
  }

  const subtitles = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='reveal-subtitle']")
  );

  for (const subtitle of subtitles) {
    const showSubtitle = (delay = 0) => {
      gsap.killTweensOf(subtitle);
      gsap.to(subtitle, {
        opacity: 1,
        y: 0,
        duration: MOTION_CONFIG.durations.base,
        delay,
        ease: MOTION_CONFIG.eases.power3Out,
        overwrite: "auto",
      });
    };

    const hideSubtitleAbove = () => {
      gsap.killTweensOf(subtitle);
      gsap.to(subtitle, {
        opacity: 0,
        y: -14,
        duration: MOTION_CONFIG.durations.fast + 0.1,
        ease: MOTION_CONFIG.eases.power2Out,
        overwrite: "auto",
      });
    };

    const hideSubtitleBelow = () => {
      gsap.killTweensOf(subtitle);
      gsap.to(subtitle, {
        opacity: 0,
        y: 20,
        duration: MOTION_CONFIG.durations.fast + 0.1,
        ease: MOTION_CONFIG.eases.power2Out,
        overwrite: "auto",
      });
    };

    if (isBelowThreshold(subtitle, 0.9)) {
      gsap.set(subtitle, { opacity: 0, y: 20 });
    }

    ScrollTrigger.create({
      trigger: subtitle,
      start: "top 90%",
      end: "bottom 6%",
      invalidateOnRefresh: true,
      onEnter: () => showSubtitle(0.08),
      onLeave: hideSubtitleAbove,
      onEnterBack: () => showSubtitle(),
      onLeaveBack: hideSubtitleBelow,
      onRefresh: (self) => {
        if (self.isActive) {
          gsap.killTweensOf(subtitle);
          gsap.set(subtitle, { opacity: 1, y: 0 });
        } else if (self.progress >= 1) {
          gsap.killTweensOf(subtitle);
          gsap.set(subtitle, { opacity: 0, y: -14 });
        } else if (self.progress <= 0) {
          gsap.killTweensOf(subtitle);
          gsap.set(subtitle, { opacity: 0, y: 20 });
        }
      },
    });
  }

  const titles = Array.from(
    root.querySelectorAll<HTMLElement>(
      "[data-motion='reveal-title'], [data-motion='cta-title']"
    )
  );

  for (const titleEl of titles) {
    const isCta = titleEl.dataset.motion === "cta-title";

    try {
      SplitText.create(titleEl, {
        type: "lines,words",
        mask: "lines",
        tag: "span",
        linesClass: "split-line",
        wordsClass: "split-word",
        autoSplit: true,
        onSplit(self) {
          try {
            if (!titleEl.isConnected || !self.lines || self.lines.length === 0) {
              return;
            }

            const rect = titleEl.getBoundingClientRect();
            const isBelowNow = rect.top > window.innerHeight * 0.88;
            const isAboveNow = rect.bottom < window.innerHeight * 0.06;

            if (isBelowNow) {
              gsap.set(self.lines, {
                yPercent: 115,
                opacity: 0,
                ...(isCta ? { scale: 1.04 } : {}),
              });
            } else if (isAboveNow) {
              gsap.set(self.lines, { yPercent: -65, opacity: 0, scale: 1 });
            } else {
              gsap.set(self.lines, { yPercent: 0, opacity: 1, scale: 1 });
            }

            const revealLines = () => {
              gsap.killTweensOf(self.lines);
              gsap.to(self.lines, {
                yPercent: 0,
                opacity: 1,
                scale: 1,
                duration: MOTION_CONFIG.durations.titleLine,
                stagger: MOTION_CONFIG.stagger.lines,
                ease: MOTION_CONFIG.eases.expoOut,
                overwrite: "auto",
              });
            };

            const hideAbove = () => {
              gsap.killTweensOf(self.lines);
              gsap.to(self.lines, {
                yPercent: -65,
                opacity: 0,
                duration: MOTION_CONFIG.durations.fast + 0.18,
                stagger: 0.03,
                ease: MOTION_CONFIG.eases.power2Out,
                overwrite: "auto",
              });
            };

            const hideBelow = () => {
              gsap.killTweensOf(self.lines);
              gsap.to(self.lines, {
                yPercent: 115,
                opacity: 0,
                ...(isCta ? { scale: 1.04 } : {}),
                duration: MOTION_CONFIG.durations.fast + 0.18,
                stagger: 0.03,
                ease: MOTION_CONFIG.eases.power2Out,
                overwrite: "auto",
              });
            };

            return ScrollTrigger.create({
              trigger: titleEl,
              start: "top 88%",
              end: "bottom 6%",
              invalidateOnRefresh: true,
              onEnter: revealLines,
              onLeave: hideAbove,
              onEnterBack: revealLines,
              onLeaveBack: hideBelow,
              onRefresh: (st) => {
                if (!titleEl.isConnected || !self.lines || self.lines.length === 0) {
                  return;
                }
                if (st.isActive) {
                  gsap.killTweensOf(self.lines);
                  gsap.set(self.lines, { yPercent: 0, opacity: 1, scale: 1 });
                } else if (st.progress >= 1) {
                  gsap.killTweensOf(self.lines);
                  gsap.set(self.lines, { yPercent: -65, opacity: 0, scale: 1 });
                } else if (st.progress <= 0) {
                  gsap.killTweensOf(self.lines);
                  gsap.set(self.lines, {
                    yPercent: 115,
                    opacity: 0,
                    ...(isCta ? { scale: 1.04 } : {}),
                  });
                }
              },
            });
          } catch {
            gsap.set(titleEl, { opacity: 1, clearProps: "transform" });
            return undefined;
          }
        },
      });
    } catch {
      gsap.set(titleEl, { opacity: 1, clearProps: "transform" });
    }
  }
}

export function setupServicesMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace
): void {
  const cards = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='service-card']")
  );
  if (cards.length === 0) return;

  cards.forEach((wrapper, idx) => {
    const colDelay = (idx % 2) * MOTION_CONFIG.stagger.cards;

    if (isBelowThreshold(wrapper, 0.88)) {
      gsap.set(wrapper, {
        y: MOTION_CONFIG.services.enterY,
        opacity: 0,
        scale: MOTION_CONFIG.services.enterScale,
      });
    }

    ScrollTrigger.create({
      trigger: wrapper,
      start: "top 88%",
      invalidateOnRefresh: true,
      onEnter: () => {
        gsap.killTweensOf(wrapper);
        gsap.to(wrapper, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: MOTION_CONFIG.durations.slow,
          delay: colDelay,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(wrapper, { clearProps: "transform" });
          },
        });
      },
      onLeaveBack: () => {
        gsap.killTweensOf(wrapper);
        gsap.to(wrapper, {
          y: MOTION_CONFIG.services.enterY,
          opacity: 0,
          scale: MOTION_CONFIG.services.enterScale,
          duration: MOTION_CONFIG.durations.fast + 0.15,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
    });

    // Reversible top-exit dim & shrink scrub on the inner card surface
    const inner = wrapper.querySelector<HTMLElement>("[data-motion='service-card-exit']");
    if (inner) {
      gsap.fromTo(
        inner,
        { opacity: 1, scale: 1 },
        {
          opacity: MOTION_CONFIG.services.exitOpacity,
          scale: MOTION_CONFIG.services.exitScale,
          ease: MOTION_CONFIG.eases.none,
          scrollTrigger: {
            trigger: wrapper,
            start: "top 16%",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  });
}

export function setupPackagesMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace,
  countedPriceKeys: Set<string>
): () => void {
  const section = root.querySelector<HTMLElement>("#packages");
  if (!section) return () => undefined;

  const activePriceRestores = new Set<() => void>();

  const flushActivePriceRestores = () => {
    for (const restore of Array.from(activePriceRestores)) {
      restore();
    }
    activePriceRestores.clear();
  };

  const triggerPricesInScope = (scopeEl: HTMLElement) => {
    flushActivePriceRestores();
    const prices = Array.from(
      scopeEl.querySelectorAll<HTMLElement>("[data-motion='package-price']")
    );
    for (const priceEl of prices) {
      animatePackageCardPrice(priceEl, countedPriceKeys, gsap, activePriceRestores);
    }
  };

  const getCurrentCards = () =>
    Array.from(section.querySelectorAll<HTMLElement>("[data-motion='package-card']"));

  const setPopularGlow = (cards: HTMLElement[], borderOp: number, glowOp: number) => {
    const popularCards = cards.filter((c) => c.dataset.popular === "true");
    if (popularCards.length === 0) return;

    gsap.to(popularCards, {
      "--popular-border-opacity": borderOp,
      "--popular-glow-opacity": glowOp,
      duration: MOTION_CONFIG.durations.base,
      ease: MOTION_CONFIG.eases.power3Out,
      overwrite: "auto",
    });
  };

  const revealCards = (cards: HTMLElement[], useStagger: number) => {
    if (cards.length === 0) return;
    gsap.killTweensOf(cards);
    gsap.to(cards, {
      y: 0,
      opacity: 1,
      scale: (idx) =>
        cards[idx]?.dataset.popular === "true" ? MOTION_CONFIG.packages.popularScale : 1,
      duration: MOTION_CONFIG.durations.slow,
      stagger: useStagger,
      ease: MOTION_CONFIG.eases.expoOut,
      overwrite: "auto",
      onComplete: () => {
        for (const card of cards) {
          if (card.dataset.popular !== "true") {
            gsap.set(card, { clearProps: "transform" });
          }
        }
      },
    });
    setPopularGlow(cards, 1, MOTION_CONFIG.packages.popularGlowOpacity);
  };

  const hideCardsBelow = (cards: HTMLElement[]) => {
    if (cards.length === 0) return;
    gsap.killTweensOf(cards);
    gsap.to(cards, {
      y: MOTION_CONFIG.packages.enterY,
      opacity: 0,
      scale: 0.96,
      duration: MOTION_CONFIG.durations.fast + 0.15,
      stagger: 0.04,
      ease: MOTION_CONFIG.eases.power2Out,
      overwrite: "auto",
    });
    setPopularGlow(cards, 0, 0);
  };

  const hideCardsAbove = (cards: HTMLElement[]) => {
    if (cards.length === 0) return;
    gsap.killTweensOf(cards);
    gsap.to(cards, {
      y: -18,
      opacity: 0.28,
      scale: 0.97,
      duration: MOTION_CONFIG.durations.fast + 0.15,
      stagger: 0.04,
      ease: MOTION_CONFIG.eases.power2Out,
      overwrite: "auto",
    });
  };

  const initialCards = getCurrentCards();
  const cardsContainer =
    section.querySelector<HTMLElement>("[role='tabpanel']") ?? initialCards[0] ?? section;

  const belowStart = initialCards.filter((card) => isBelowThreshold(card, 0.88));
  if (belowStart.length > 0) {
    gsap.set(belowStart, {
      y: MOTION_CONFIG.packages.enterY,
      opacity: 0,
      scale: 0.96,
    });
    for (const card of belowStart) {
      if (card.dataset.popular === "true") {
        card.style.setProperty("--popular-border-opacity", "0");
        card.style.setProperty("--popular-glow-opacity", "0");
      }
    }
  }

  ScrollTrigger.create({
    trigger: cardsContainer,
    start: "top 88%",
    end: "bottom 8%",
    invalidateOnRefresh: true,
    onEnter: () => {
      revealCards(getCurrentCards(), MOTION_CONFIG.stagger.cards);
      triggerPricesInScope(section);
    },
    onLeave: () => {
      hideCardsAbove(getCurrentCards());
    },
    onEnterBack: () => {
      revealCards(getCurrentCards(), MOTION_CONFIG.stagger.cards);
      triggerPricesInScope(section);
    },
    onLeaveBack: () => {
      hideCardsBelow(getCurrentCards());
    },
  });

  const onTabChange = () => {
    window.requestAnimationFrame(() => {
      const nextCards = getCurrentCards();
      if (nextCards.length === 0) return;

      gsap.fromTo(
        nextCards,
        { opacity: 0, y: MOTION_CONFIG.packages.tabEnterY, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: (idx) =>
            nextCards[idx]?.dataset.popular === "true"
              ? MOTION_CONFIG.packages.popularScale
              : 1,
          duration: MOTION_CONFIG.durations.base,
          stagger: MOTION_CONFIG.stagger.tabs,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
          onComplete: () => {
            for (const card of nextCards) {
              if (card.dataset.popular !== "true") {
                gsap.set(card, { clearProps: "transform" });
              }
            }
          },
        }
      );

      const popularCards = nextCards.filter((c) => c.dataset.popular === "true");
      if (popularCards.length > 0) {
        gsap.fromTo(
          popularCards,
          { "--popular-border-opacity": 0, "--popular-glow-opacity": 0 },
          {
            "--popular-border-opacity": 1,
            "--popular-glow-opacity": MOTION_CONFIG.packages.popularGlowOpacity,
            duration: MOTION_CONFIG.durations.base,
            ease: MOTION_CONFIG.eases.power3Out,
            overwrite: "auto",
          }
        );
      }

      triggerPricesInScope(section);
      ScrollTrigger.refresh();
    });
  };

  window.addEventListener("superstudio:packages-tab-change", onTabChange);
  return () => {
    window.removeEventListener("superstudio:packages-tab-change", onTabChange);
    flushActivePriceRestores();
  };
}

export function setupProcessMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace
): () => void {
  const section = root.querySelector<HTMLElement>("[data-motion='process-section']");
  if (!section) return () => undefined;

  const hLine = section.querySelector<HTMLElement>(
    "[data-motion='process-line-horizontal']"
  );
  const vLines = Array.from(
    section.querySelectorAll<HTMLElement>("[data-motion='process-line-vertical']")
  );
  const steps = Array.from(
    section.querySelectorAll<HTMLElement>("[data-motion='process-step']")
  );
  if (steps.length === 0) return () => undefined;

  const subMm = gsap.matchMedia(root);

  const restoreStepsVisibility = () => {
    for (const step of steps) {
      step.removeAttribute("data-lit");
      gsap.set(step, { opacity: 1, clearProps: "transform" });
      const content = step.querySelector<HTMLElement>(
        "[data-motion='process-step-content']"
      );
      if (content) {
        gsap.set(content, { opacity: 1 });
      }
    }
  };

  subMm.add("(min-width: 1024px)", () => {
    try {
      if (!hLine) return;

      steps.forEach((step, idx) => {
        if (isBelowThreshold(step, 0.88)) {
          gsap.set(step, { opacity: 0, y: 28 });
        }

        ScrollTrigger.create({
          trigger: step,
          start: "top 88%",
          end: "bottom 6%",
          invalidateOnRefresh: true,
          onEnter: () => {
            gsap.killTweensOf(step);
            gsap.to(step, {
              opacity: 1,
              y: 0,
              duration: MOTION_CONFIG.durations.base,
              delay: idx * MOTION_CONFIG.stagger.cards,
              ease: MOTION_CONFIG.eases.expoOut,
              overwrite: "auto",
            });
          },
          onEnterBack: () => {
            gsap.killTweensOf(step);
            gsap.to(step, {
              opacity: 1,
              y: 0,
              duration: MOTION_CONFIG.durations.base,
              ease: MOTION_CONFIG.eases.expoOut,
              overwrite: "auto",
            });
          },
          onLeaveBack: () => {
            gsap.killTweensOf(step);
            gsap.to(step, {
              opacity: 0,
              y: 28,
              duration: MOTION_CONFIG.durations.fast + 0.15,
              ease: MOTION_CONFIG.eases.power2Out,
              overwrite: "auto",
            });
          },
        });
      });

      for (const step of steps) {
        step.setAttribute("data-lit", "false");
        const content = step.querySelector<HTMLElement>(
          "[data-motion='process-step-content']"
        );
        if (content && isBelowThreshold(step, 0.88)) {
          gsap.set(content, { opacity: MOTION_CONFIG.process.mutedContentOpacity });
        }
      }

      const updateStepStates = (progress: number) => {
        const denom = Math.max(1, steps.length - 1);
        steps.forEach((step, idx) => {
          const threshold = idx === 0 ? 0.04 : (idx / denom) * 0.92;
          const lit = progress >= threshold;
          const prevLit = step.getAttribute("data-lit") === "true";
          if (lit !== prevLit) {
            step.setAttribute("data-lit", lit ? "true" : "false");
            const content = step.querySelector<HTMLElement>(
              "[data-motion='process-step-content']"
            );
            if (content) {
              gsap.to(content, {
                opacity: lit ? 1 : MOTION_CONFIG.process.mutedContentOpacity,
                duration: MOTION_CONFIG.durations.fast,
                ease: MOTION_CONFIG.eases.power2Out,
                overwrite: "auto",
              });
            }
          }
        });
      };

      gsap.fromTo(
        hLine,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: MOTION_CONFIG.eases.none,
          scrollTrigger: {
            trigger: section,
            start: "top 65%",
            end: "bottom 60%",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => updateStepStates(self.progress),
            onRefresh: (self) => updateStepStates(self.progress),
          },
        }
      );

      return () => {
        for (const step of steps) {
          step.removeAttribute("data-lit");
        }
      };
    } catch {
      restoreStepsVisibility();
      return undefined;
    }
  });

  subMm.add("(max-width: 1023px)", () => {
    try {
      steps.forEach((step, idx) => {
        const content = step.querySelector<HTMLElement>(
          "[data-motion='process-step-content']"
        );
        if (content && isBelowThreshold(step, 0.88)) {
          gsap.set(content, { opacity: MOTION_CONFIG.process.mutedContentOpacity });
        }
        step.setAttribute("data-lit", "false");

        ScrollTrigger.create({
          trigger: step,
          start: "top 72%",
          end: "bottom 40%",
          onToggle: (self) => {
            const lit = self.isActive || self.progress > 0;
            step.setAttribute("data-lit", lit ? "true" : "false");
            if (content) {
              gsap.to(content, {
                opacity: lit ? 1 : MOTION_CONFIG.process.mutedContentOpacity,
                duration: MOTION_CONFIG.durations.fast,
                overwrite: "auto",
              });
            }
          },
        });

        const vLine = vLines[idx];
        if (vLine) {
          gsap.fromTo(
            vLine,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: MOTION_CONFIG.eases.none,
              scrollTrigger: {
                trigger: step,
                start: "top 68%",
                end: "bottom 55%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      return () => {
        for (const step of steps) {
          step.removeAttribute("data-lit");
        }
      };
    } catch {
      restoreStepsVisibility();
      return undefined;
    }
  });

  return () => {
    subMm.revert();
  };
}

export function setupFaqAndContactMotion(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace
): () => void {
  const faqItems = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='faq-item']")
  );

  faqItems.forEach((item, idx) => {
    if (isBelowThreshold(item, 0.9)) {
      gsap.set(item, { opacity: 0, y: 24 });
    }

    ScrollTrigger.create({
      trigger: item,
      start: "top 90%",
      end: "bottom 6%",
      invalidateOnRefresh: true,
      onEnter: () => {
        gsap.killTweensOf(item);
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: MOTION_CONFIG.durations.base,
          delay: (idx % 3) * MOTION_CONFIG.stagger.faq,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
        });
      },
      onLeave: () => {
        gsap.killTweensOf(item);
        gsap.to(item, {
          opacity: 0.25,
          y: -10,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
      onEnterBack: () => {
        gsap.killTweensOf(item);
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: MOTION_CONFIG.durations.base,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
        });
      },
      onLeaveBack: () => {
        gsap.killTweensOf(item);
        gsap.to(item, {
          opacity: 0,
          y: 24,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
    });
  });

  const formFields = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='form-field']")
  );

  formFields.forEach((field, idx) => {
    if (isBelowThreshold(field, 0.92)) {
      gsap.set(field, { opacity: 0, y: 20 });
    }

    ScrollTrigger.create({
      trigger: field,
      start: "top 92%",
      end: "bottom 4%",
      invalidateOnRefresh: true,
      onEnter: () => {
        gsap.killTweensOf(field);
        gsap.to(field, {
          opacity: 1,
          y: 0,
          duration: MOTION_CONFIG.durations.base,
          delay: (idx % 3) * MOTION_CONFIG.stagger.fields,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
        });
      },
      onEnterBack: () => {
        gsap.killTweensOf(field);
        gsap.to(field, {
          opacity: 1,
          y: 0,
          duration: MOTION_CONFIG.durations.base,
          ease: MOTION_CONFIG.eases.expoOut,
          overwrite: "auto",
        });
      },
      onLeaveBack: () => {
        gsap.killTweensOf(field);
        gsap.to(field, {
          opacity: 0,
          y: 20,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
    });
  });

  const magneticButtons = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='magnetic']")
  );
  const cleanups: Array<() => void> = [];

  for (const btn of magneticButtons) {
    const xTo = gsap.quickTo(btn, "x", {
      duration: MOTION_CONFIG.durations.magneticFollow,
      ease: MOTION_CONFIG.eases.power3Out,
    });
    const yTo = gsap.quickTo(btn, "y", {
      duration: MOTION_CONFIG.durations.magneticFollow,
      ease: MOTION_CONFIG.eases.power3Out,
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      const maxOffset = MOTION_CONFIG.magnetic.maxOffsetPx;
      const clampedX = Math.max(
        -maxOffset,
        Math.min(maxOffset, relX * MOTION_CONFIG.magnetic.pullRatio)
      );
      const clampedY = Math.max(
        -maxOffset,
        Math.min(maxOffset, relY * MOTION_CONFIG.magnetic.pullRatio)
      );
      xTo(clampedX);
      yTo(clampedY);
    };

    const onPointerLeave = () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: MOTION_CONFIG.durations.magneticReturn,
        ease: MOTION_CONFIG.eases.expoOut,
      });
    };

    btn.addEventListener("pointermove", onPointerMove);
    btn.addEventListener("pointerleave", onPointerLeave);
    cleanups.push(() => {
      btn.removeEventListener("pointermove", onPointerMove);
      btn.removeEventListener("pointerleave", onPointerLeave);
      gsap.set(btn, { clearProps: "x,y" });
    });
  }

  return () => {
    for (const fn of cleanups) {
      fn();
    }
  };
}

export function setupLiteSectionReveals(
  root: HTMLElement,
  gsap: typeof gsapNamespace,
  ScrollTrigger: typeof ScrollTriggerNamespace
): () => void {
  const targets = Array.from(
    root.querySelectorAll<HTMLElement>(
      [
        "[data-motion='reveal-label']",
        "[data-motion='reveal-title']",
        "[data-motion='cta-title']",
        "[data-motion='reveal-subtitle']",
        "[data-motion='service-card']",
        "[data-motion='package-card']",
        "[data-motion='process-step']",
        "[data-motion='faq-item']",
        "[data-motion='form-field']",
      ].join(", ")
    )
  );

  for (const target of targets) {
    if (isBelowThreshold(target, 0.9)) {
      gsap.set(target, { y: MOTION_CONFIG.liteReveal.y, opacity: 0 });
    }

    ScrollTrigger.create({
      trigger: target,
      start: "top 90%",
      end: "bottom 6%",
      invalidateOnRefresh: true,
      onEnter: () => {
        gsap.killTweensOf(target);
        gsap.to(target, {
          y: 0,
          opacity: 1,
          duration: MOTION_CONFIG.liteReveal.duration,
          ease: MOTION_CONFIG.eases.power3Out,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(target, { clearProps: "transform" });
          },
        });
      },
      onLeave: () => {
        gsap.killTweensOf(target);
        gsap.to(target, {
          y: -12,
          opacity: 0.25,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
      onEnterBack: () => {
        gsap.killTweensOf(target);
        gsap.to(target, {
          y: 0,
          opacity: 1,
          duration: MOTION_CONFIG.liteReveal.duration,
          ease: MOTION_CONFIG.eases.power3Out,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(target, { clearProps: "transform" });
          },
        });
      },
      onLeaveBack: () => {
        gsap.killTweensOf(target);
        gsap.to(target, {
          y: MOTION_CONFIG.liteReveal.y,
          opacity: 0,
          duration: MOTION_CONFIG.durations.fast + 0.1,
          ease: MOTION_CONFIG.eases.power2Out,
          overwrite: "auto",
        });
      },
    });
  }

  const processSteps = Array.from(
    root.querySelectorAll<HTMLElement>("[data-motion='process-step']")
  );
  for (const step of processSteps) {
    ScrollTrigger.create({
      trigger: step,
      start: "top 84%",
      end: "bottom 10%",
      onEnter: () => {
        step.setAttribute("data-lit", "true");
      },
      onLeaveBack: () => {
        step.setAttribute("data-lit", "false");
      },
    });
  }

  const onTabChange = () => {
    window.requestAnimationFrame(() => {
      const nextCards = Array.from(
        root.querySelectorAll<HTMLElement>("#packages [data-motion='package-card']")
      );
      if (nextCards.length === 0) return;

      gsap.fromTo(
        nextCards,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_CONFIG.durations.fast + 0.15,
          stagger: MOTION_CONFIG.stagger.tabs,
          ease: MOTION_CONFIG.eases.power3Out,
          overwrite: "auto",
          onComplete: () => {
            gsap.set(nextCards, { clearProps: "transform" });
          },
        }
      );
      ScrollTrigger.refresh();
    });
  };

  window.addEventListener("superstudio:packages-tab-change", onTabChange);
  return () => {
    window.removeEventListener("superstudio:packages-tab-change", onTabChange);
  };
}
