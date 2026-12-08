import { getTranslations } from "next-intl/server";

export async function SkipToContent() {
  const t = await getTranslations("common");

  return (
    <a
      href="#main-content"
      className="focus:z-toast focus:bg-primary focus:text-small focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:px-4 focus:py-2 focus:font-medium focus:shadow-md"
    >
      {t("skipToContent")}
    </a>
  );
}
