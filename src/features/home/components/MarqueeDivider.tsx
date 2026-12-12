import type { AppLocale } from "@/lib/i18n/routing";

export interface MarqueeDividerProps {
  locale: AppLocale;
  wordsText: string;
}

function parseMarqueeWords(raw: string): string[] {
  const parts = raw
    .split(/[·•|,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : ["SUPER STUDIO"];
}

function MarqueeGroup({
  words,
  isArabic,
}: {
  words: readonly string[];
  isArabic: boolean;
}) {
  return (
    <div
      data-motion="marquee-group"
      className="flex shrink-0 items-center gap-6 pe-6 sm:gap-10 sm:pe-10"
    >
      {words.map((word, index) => (
        <div
          key={`${word}-${index}`}
          className="flex shrink-0 items-center gap-6 sm:gap-10"
        >
          <span
            className={
              isArabic
                ? "marquee-outline text-[clamp(2.25rem,5.5vw,5rem)] leading-[1.2] font-black whitespace-nowrap select-none"
                : "marquee-outline font-display text-[clamp(2.25rem,5.5vw,5rem)] leading-none font-black tracking-[-0.02em] whitespace-nowrap uppercase select-none"
            }
          >
            {word}
          </span>
          <span
            aria-hidden="true"
            className="bg-gradient-liquid size-2 shrink-0 rounded-full opacity-70 sm:size-2.5"
          />
        </div>
      ))}
    </div>
  );
}

export function MarqueeDivider({ locale, wordsText }: MarqueeDividerProps) {
  const words = parseMarqueeWords(wordsText);
  const isArabic = locale === "ar";

  return (
    <div
      data-motion="marquee"
      aria-hidden="true"
      className="border-border bg-bg relative w-full overflow-hidden border-y py-8 sm:py-10"
    >
      <div
        data-motion="marquee-track"
        className="flex w-max items-center will-change-transform"
      >
        <MarqueeGroup words={words} isArabic={isArabic} />
        <MarqueeGroup words={words} isArabic={isArabic} />
      </div>
    </div>
  );
}
