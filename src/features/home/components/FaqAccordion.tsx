"use client";

import { ChevronDown } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface FaqAccordionItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqAccordionProps {
  items: readonly FaqAccordionItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (items.length === 0) return;

    let targetIndex: number | null = null;
    if (event.key === "ArrowDown") {
      targetIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowUp") {
      targetIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = items.length - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      triggerRefs.current[targetIndex]?.focus();
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="divide-border border-border bg-surface-1 divide-y rounded-(--radius-lg) border">
      {items.map((item, index) => {
        const isOpen = openId === item.id;
        const triggerId = `faq-trigger-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id} data-motion="faq-item">
            <h3>
              <button
                ref={(el) => {
                  triggerRefs.current[index] = el;
                }}
                type="button"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="text-body text-text hover:bg-surface-2/60 focus-visible:ring-accent-blue flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-start font-bold transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={cn(
                    "text-text-muted size-5 shrink-0 transition-transform duration-300 ease-(--ease) motion-reduce:transition-none",
                    isOpen ? "text-text rotate-180" : ""
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-(--ease) motion-reduce:transition-none",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="text-small text-text-muted px-6 pb-6 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
