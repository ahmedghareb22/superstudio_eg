import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/Container";
import { SectionAnchorLink } from "@/components/layout/SectionAnchorLink";
import { buttonVariants } from "@/components/ui/button";
import { homeAnchorNavItems } from "@/config/navigation";
import { Link } from "@/lib/i18n/navigation";

export default async function NotFoundPage() {
  const [tNotFound, tNav] = await Promise.all([
    getTranslations("notFound"),
    getTranslations("nav"),
  ]);

  return (
    <main className="relative isolate flex min-h-[calc(100dvh-var(--header-height)-14rem)] items-center overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-64 w-md -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[90px]"
        style={{ background: "var(--gradient-liquid)" }}
      />

      <Container>
        <div className="border-border bg-surface-1 relative mx-auto max-w-3xl rounded-(--radius-lg) border p-8 sm:p-12 lg:p-14">
          <div className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-(--border) pb-6">
              <p className="text-small text-text-muted font-medium">
                {tNotFound("eyebrow")}
              </p>
              <span
                dir="ltr"
                className="font-display text-text-faint text-4xl font-black tracking-tight tabular-nums sm:text-5xl"
              >
                404
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-h1 text-text font-bold">{tNotFound("title")}</h1>
              <p className="text-body text-text-muted max-w-2xl leading-relaxed">
                {tNotFound("description")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/"
                prefetch={false}
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className: "shrink-0 whitespace-nowrap",
                })}
              >
                <ArrowLeft
                  className="size-4 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
                <span>{tNotFound("backHome")}</span>
              </Link>

              <SectionAnchorLink
                href="/#contact"
                className={buttonVariants({
                  variant: "secondary",
                  size: "lg",
                  className: "shrink-0 whitespace-nowrap",
                })}
              >
                <span>{tNotFound("contactUs")}</span>
                <ArrowRight
                  className="size-4 shrink-0 rtl:rotate-180"
                  aria-hidden="true"
                />
              </SectionAnchorLink>
            </div>

            <div className="border-border flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-6">
              <span className="text-small text-text-faint font-medium">
                {tNotFound("quickLinksHeading")}:
              </span>
              <nav
                aria-label={tNotFound("quickLinksHeading")}
                className="flex flex-wrap items-center gap-x-5 gap-y-2"
              >
                {homeAnchorNavItems.map((item) => (
                  <SectionAnchorLink
                    key={item.href}
                    href={item.href}
                    className="text-small text-text-muted hover:text-text inline-flex min-h-10 items-center whitespace-nowrap underline-offset-4 transition-colors hover:underline"
                  >
                    {tNav(item.key)}
                  </SectionAnchorLink>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
