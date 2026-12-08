import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const sectionVariants = cva("w-full", {
  variants: {
    spacing: {
      sm: "py-10 md:py-12",
      md: "py-14 md:py-20",
      lg: "py-20 md:py-28",
    },
    surface: {
      default: "bg-background",
      subtle: "bg-surface-subtle",
      card: "bg-surface",
    },
  },
  defaultVariants: {
    spacing: "md",
    surface: "default",
  },
});

export interface SectionProps extends VariantProps<typeof sectionVariants> {
  children: ReactNode;
  className?: string;
  id?: string;
}

export function Section({ children, className, spacing, surface, id }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        sectionVariants({ spacing, surface }),
        id ? "scroll-mt-[calc(var(--header-height)+16px)]" : null,
        className
      )}
    >
      {children}
    </section>
  );
}
