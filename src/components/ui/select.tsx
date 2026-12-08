import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type SelectProps = ComponentProps<"select">;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <div className="relative w-full">
      <select
        className={cn(
          "border-border bg-surface-1 text-body text-text focus-visible:border-accent-blue focus-visible:ring-accent-blue/30 aria-invalid:border-error aria-invalid:focus-visible:ring-error/25 min-h-11 w-full appearance-none rounded-[16px] border py-2.5 ps-4 pe-10 text-start transition-[border-color,box-shadow] duration-200 focus-visible:shadow-[0_0_24px_-6px_var(--accent-blue)] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="text-text-muted pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2"
      />
    </div>
  );
}
