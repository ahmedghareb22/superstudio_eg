"use client";

export function ScrollProgressBar() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-(--z-drawer) h-0.5 overflow-hidden"
    >
      <div
        data-motion="scroll-progress"
        className="bg-gradient-liquid h-full w-full origin-left scale-x-0 will-change-transform rtl:origin-right"
      />
    </div>
  );
}
