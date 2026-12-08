import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-(--container) ps-4 pe-4 sm:ps-6 sm:pe-6 lg:ps-8 lg:pe-8",
        className
      )}
    >
      {children}
    </div>
  );
}
