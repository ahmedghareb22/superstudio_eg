import { MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getSiteSettings } from "@/features/content/queries";

export async function FloatingWhatsApp() {
  const settings = await getSiteSettings();
  if (!settings.show_whatsapp_button) {
    return null;
  }

  const digits = settings.whatsapp_number.replace(/\D/g, "");
  if (!digits) {
    return null;
  }

  const t = await getTranslations("common");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(t("whatsappGreeting"))}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappCta")}
      title={t("whatsappCta")}
      className="bg-success text-success-foreground focus-visible:ring-accent-blue focus-visible:ring-offset-bg fixed end-5 bottom-5 z-(--z-sticky) inline-flex size-12 items-center justify-center rounded-full shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none"
    >
      <MessageCircle className="size-6" aria-hidden="true" />
    </a>
  );
}
