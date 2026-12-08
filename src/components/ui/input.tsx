import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type InputProps = ComponentProps<"input">;

export function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "border-border bg-surface-1 text-body text-text placeholder:text-text-faint focus-visible:border-accent-blue focus-visible:ring-accent-blue/30 aria-invalid:border-error aria-invalid:focus-visible:ring-error/25 min-h-11 w-full rounded-[16px] border px-4 py-2.5 text-start transition-[border-color,box-shadow] duration-200 focus-visible:shadow-[0_0_24px_-6px_var(--accent-blue)] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45",
        className
      )}
      {...props}
    />
  );
}
