import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  label: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({
  label,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl space-y-4", className)}>
      <p data-motion="reveal-label" className="tech-label">
        {label}
      </p>
      <h2
        data-motion="reveal-title"
        className="display-heading text-[length:var(--text-h2)]"
      >
        {title}
      </h2>
      {description ? (
        <p data-motion="reveal-subtitle" className="text-body text-text-muted max-w-2xl">
          {description}
        </p>
      ) : null}
    </div>
  );
}
