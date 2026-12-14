import { getTranslations } from "next-intl/server";
import { InkLoadingView } from "@/components/shared/InkLoadingView";

export default async function LocaleLoadingPage() {
  const t = await getTranslations("loading");

  return (
    <InkLoadingView
      variant="transition"
      label={t("transitionLabel")}
      ariaLabel={t("ariaLabel")}
      isRouteFallback
    />
  );
}
