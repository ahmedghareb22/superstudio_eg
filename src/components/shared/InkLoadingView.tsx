import { cn } from "@/lib/utils";

export interface InkLoadingViewProps {
  variant: "initial" | "transition";
  label: string;
  ariaLabel: string;
  progress?: number;
  exiting?: boolean;
  isRouteFallback?: boolean;
}

export function InkLoadingView({
  variant,
  label,
  ariaLabel,
  progress,
  exiting = false,
  isRouteFallback = false,
}: InkLoadingViewProps) {
  const hasProgress = typeof progress === "number";
  const clampedProgress = hasProgress
    ? Math.max(0, Math.min(100, Math.round(progress)))
    : 0;
  const formattedPercent = `${String(clampedProgress).padStart(2, "0")}%`;

  if (variant === "transition") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={ariaLabel}
        data-ink-loader="transition"
        data-variant="transition"
        data-exiting={exiting ? "true" : "false"}
        data-route-loading-fallback={isRouteFallback ? "true" : undefined}
        className={cn(
          "ink-loader-overlay fixed inset-0 z-55 flex items-center justify-center bg-[#0b0b0c]/88 backdrop-blur-md select-none",
          exiting && "pointer-events-none"
        )}
      >
        {/* Top liquid gradient progress rail */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="fixed inset-x-0 top-0 h-[3px] overflow-hidden bg-white/6"
        >
          {hasProgress ? (
            <div
              className="ink-loader-bar-fill h-full w-full"
              style={{ transform: `scaleX(${clampedProgress / 100})` }}
            />
          ) : (
            <div className="ink-loader-sweep h-full w-1/2" />
          )}
        </div>

        {/* Subtle ambient liquid aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-55"
        >
          <div className="ink-loader-blob ink-loader-blob-1 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          <div className="ink-loader-blob ink-loader-blob-2 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>

        {/* Compact centered transition lockup */}
        <div className="relative flex flex-col items-center gap-4 px-6 text-center">
          <div className="relative flex size-14 items-center justify-center">
            <div aria-hidden="true" className="ink-loader-ring absolute inset-0" />
            <div
              aria-hidden="true"
              className="font-display relative flex size-11 items-center justify-center rounded-full bg-[#111113] text-xs font-black tracking-tight text-[#f4f4f1]"
            >
              SS
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-small text-text font-medium">{label}</span>
            {hasProgress ? (
              <>
                <span aria-hidden="true" className="text-text-muted">
                  ·
                </span>
                <span
                  dir="ltr"
                  className="text-small text-text-muted font-mono tabular-nums"
                >
                  {formattedPercent}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
      data-ink-loader="initial"
      data-variant="initial"
      data-exiting={exiting ? "true" : "false"}
      data-route-loading-fallback={isRouteFallback ? "true" : undefined}
      className={cn(
        "ink-loader-overlay ink-loader-grid fixed inset-0 z-55 flex flex-col items-center justify-center overflow-hidden select-none",
        exiting && "pointer-events-none"
      )}
    >
      {/* Subtle grain texture matching root body */}
      <div aria-hidden="true" className="ink-grain" />

      {/* 4-color Liquid Ink ambient aura matching Hero shader palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="ink-loader-blob ink-loader-blob-1 top-[14%] left-[12%]" />
        <div className="ink-loader-blob ink-loader-blob-2 right-[10%] bottom-[14%]" />
        <div className="ink-loader-blob ink-loader-blob-3 top-[18%] right-[16%]" />
        <div className="ink-loader-blob ink-loader-blob-4 bottom-[16%] left-[18%]" />
      </div>

      {/* Centered Hero-matched wordmark + liquid progress bar */}
      <div className="relative z-10 flex w-full max-w-6xl flex-col items-center px-4 text-center">
        <div className="relative flex items-center justify-center">
          {/* Soft liquid glow echoing behind the wordmark */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="ink-loader-wordmark ink-loader-wordmark-glow hidden sm:block">
              SUPER STUDIO
            </span>
            <span className="ink-loader-wordmark ink-loader-wordmark-glow flex flex-col sm:hidden">
              <span>SUPER</span>
              <span>STUDIO</span>
            </span>
          </div>

          {/* Crisp ivory ink display wordmark matching Hero geometry */}
          <div aria-hidden="true" className="relative">
            <span className="ink-loader-wordmark hidden sm:block">SUPER STUDIO</span>
            <span className="ink-loader-wordmark flex flex-col sm:hidden">
              <span>SUPER</span>
              <span>STUDIO</span>
            </span>
          </div>
        </div>

        {/* Sleek liquid progress bar & clean typographic status */}
        <div className="mt-8 w-56 space-y-3 sm:mt-10 sm:w-72">
          <div
            dir="ltr"
            aria-hidden="true"
            className="h-[3px] w-full overflow-hidden rounded-full bg-white/10"
          >
            {hasProgress ? (
              <div
                className="ink-loader-bar-fill h-full w-full"
                style={{ transform: `scaleX(${clampedProgress / 100})` }}
              />
            ) : (
              <div className="ink-loader-sweep h-full w-1/2" />
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-small text-text-muted font-medium">{label}</span>
            {hasProgress ? (
              <span
                dir="ltr"
                className="text-small text-text font-mono font-medium tabular-nums"
              >
                {formattedPercent}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
