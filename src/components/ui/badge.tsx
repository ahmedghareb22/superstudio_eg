import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "tech-label inline-flex items-center gap-1.5 whitespace-nowrap rounded-(--radius-pill) border px-3 py-1",
  {
    variants: {
      variant: {
        default: "border-border bg-surface-1 text-text-muted",
        popular: "badge-popular text-text",
        accent: "border-accent-blue/50 bg-accent-blue/15 text-text",
        success: "border-success/40 bg-success/10 text-success",
        error: "border-error/40 bg-error/10 text-error",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
