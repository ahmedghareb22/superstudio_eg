"use client";

import { Globe } from "lucide-react";
import { useLocale } from "next-intl";
import { usePageTransition } from "@/components/shared/PageLoaderController";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";

export interface LanguageSwitcherProps {
  label: string;
  ariaLabel: string;
}

export function LanguageSwitcher({ label, ariaLabel }: LanguageSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { startTransition } = usePageTransition();

  const nextLocale: AppLocale = locale === "ar" ? "en" : "ar";

  function handleSwitch() {
    startTransition();
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSwitch}
      aria-label={ariaLabel}
      className="gap-1.5 px-3"
    >
      <Globe className="size-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Button>
  );
}
