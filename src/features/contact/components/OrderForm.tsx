"use client";

import { ArrowRight, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitContactAction } from "@/features/contact/actions";
import {
  CONTACT_METHODS,
  contactSchema,
  CUSTOM_PACKAGE_SLUG,
  resolveAllowedPackageSlug,
} from "@/features/contact/schema";
import type { ContactFieldErrorKey, ContactMethod } from "@/features/contact/types";
import type { AppLocale } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils";

export interface OrderFormPackageOption {
  slug: string;
  label: string;
}

export interface OrderFormLabels {
  formTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  contactMethodLabel: string;
  methodWhatsapp: string;
  methodCall: string;
  methodEmail: string;
  emailLabel: string;
  emailOptional: string;
  emailPlaceholder: string;
  businessLabel: string;
  businessPlaceholder: string;
  packageLabel: string;
  customPackageOption: string;
  messageLabel: string;
  messagePlaceholder: string;
  submit: string;
  submitting: string;
  thankYouTitle: string;
  sendAnother: string;
  networkError: string;
  retrySubmit: string;
  privacyNotice: string;
  errors: Record<ContactFieldErrorKey, string>;
}

export interface OrderFormProps {
  locale: AppLocale;
  packages: readonly OrderFormPackageOption[];
  initialPackageSlug: string;
  thankYouMessage: string;
  labels: OrderFormLabels;
}

function readPackageFromSearch(allowedSlugs: readonly string[]): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("package");
  if (!raw) return null;
  return resolveAllowedPackageSlug(raw, allowedSlugs);
}

export function OrderForm({
  locale,
  packages,
  initialPackageSlug,
  thankYouMessage,
  labels,
}: OrderFormProps) {
  const baseId = useId();
  const [isPending, startTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allowedSlugs = useMemo(() => packages.map((pkg) => pkg.slug), [packages]);
  const resolvedInitialSlug = resolveAllowedPackageSlug(initialPackageSlug, allowedSlugs);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contactMethod, setContactMethod] = useState<ContactMethod>("whatsapp");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [prevInitialSlug, setPrevInitialSlug] = useState<string>(resolvedInitialSlug);
  const [packageSlug, setPackageSlug] = useState<string>(resolvedInitialSlug);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<ContactFieldErrorKey, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const busy = isPending || isSubmitting;

  if (resolvedInitialSlug !== prevInitialSlug) {
    setPrevInitialSlug(resolvedInitialSlug);
    setPackageSlug(resolvedInitialSlug);
    setSubmittedMessage(null);
  }

  useEffect(() => {
    const syncFromSearch = () => {
      const fromSearch = readPackageFromSearch(allowedSlugs);
      if (fromSearch) {
        setPackageSlug(fromSearch);
      }
      if (window.location.hash === "#contact") {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
      }
    };

    const handleCustomSelect = (event: Event) => {
      const custom = event as CustomEvent<string>;
      const valid = resolveAllowedPackageSlug(custom.detail, allowedSlugs);
      setPackageSlug(valid);
      setSubmittedMessage(null);
    };

    const frame = window.requestAnimationFrame(syncFromSearch);
    window.addEventListener("popstate", syncFromSearch);
    window.addEventListener("superstudio:select-package", handleCustomSelect);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", syncFromSearch);
      window.removeEventListener("superstudio:select-package", handleCustomSelect);
    };
  }, [allowedSlugs]);

  const methodIcon = (method: ContactMethod) => {
    switch (method) {
      case "whatsapp":
        return <MessageCircle className="size-4 shrink-0" aria-hidden="true" />;
      case "call":
        return <Phone className="size-4 shrink-0" aria-hidden="true" />;
      case "email":
        return <Mail className="size-4 shrink-0" aria-hidden="true" />;
    }
  };

  const methodLabel = (method: ContactMethod) => {
    switch (method) {
      case "whatsapp":
        return labels.methodWhatsapp;
      case "call":
        return labels.methodCall;
      case "email":
        return labels.methodEmail;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setFormError(null);
    setCanRetry(false);
    setFieldErrors({});

    const payload = {
      name,
      phone,
      contact_method: contactMethod,
      email,
      business_name: businessName,
      package_slug: packageSlug,
      message,
      website: honeypot,
      locale,
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Partial<Record<ContactFieldErrorKey, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && key in labels.errors) {
          const typedKey = key as ContactFieldErrorKey;
          if (!nextErrors[typedKey]) {
            nextErrors[typedKey] = labels.errors[typedKey];
          }
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    startTransition(async () => {
      try {
        const res = await submitContactAction(payload);
        if (!res || typeof res.ok !== "boolean") {
          setFormError(labels.networkError);
          setCanRetry(true);
          return;
        }

        if (!res.ok) {
          if (res.fieldErrors) {
            setFieldErrors(res.fieldErrors);
          }
          setFormError(res.message);
          return;
        }

        setSubmittedMessage(thankYouMessage || res.message);
        setName("");
        setPhone("");
        setEmail("");
        setBusinessName("");
        setMessage("");
        setHoneypot("");
      } catch {
        setFormError(labels.networkError);
        setCanRetry(true);
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  if (submittedMessage) {
    return (
      <div className="card-popular p-8 sm:p-10">
        <div className="space-y-5 text-start">
          <div className="bg-success/15 text-success inline-flex size-12 items-center justify-center rounded-(--radius-md)">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h3 className="text-h3 text-text font-bold">{labels.thankYouTitle}</h3>
            <p className="text-body text-text-muted leading-relaxed">
              {submittedMessage}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setSubmittedMessage(null)}
          >
            {labels.sendAnother}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="card-liquid relative space-y-5 p-7 sm:p-9"
    >
      <h3 className="text-h3 text-text font-bold">{labels.formTitle}</h3>

      {/* Hidden honeypot input for automated abuse prevention */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-[9999px] h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
      >
        <input
          id={`${baseId}-website`}
          type="text"
          name="website"
          aria-hidden="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div data-motion="form-field" className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${baseId}-name`}>{labels.nameLabel}</Label>
          <Input
            id={`${baseId}-name`}
            name="name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={labels.namePlaceholder}
            aria-invalid={Boolean(fieldErrors.name)}
            disabled={busy}
          />
          {fieldErrors.name ? (
            <p role="alert" className="text-small text-error">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${baseId}-phone`}>{labels.phoneLabel}</Label>
          <Input
            id={`${baseId}-phone`}
            name="phone"
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={labels.phonePlaceholder}
            aria-invalid={Boolean(fieldErrors.phone)}
            disabled={busy}
          />
          {fieldErrors.phone ? (
            <p role="alert" className="text-small text-error">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>
      </div>

      <div data-motion="form-field" className="space-y-2">
        <span className="text-small text-text block font-medium">
          {labels.contactMethodLabel}
        </span>
        <div
          role="radiogroup"
          aria-label={labels.contactMethodLabel}
          className="grid gap-2.5 sm:grid-cols-3"
        >
          {CONTACT_METHODS.map((method) => {
            const active = contactMethod === method;
            return (
              <button
                key={method}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={busy}
                onClick={() => setContactMethod(method)}
                className={cn(
                  "text-small focus-visible:ring-accent-blue flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-(--radius-md) border px-3.5 py-2.5 font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  active
                    ? "border-accent-blue bg-accent-blue/15 text-text"
                    : "border-border bg-surface-2/60 text-text-muted hover:border-border-strong hover:text-text"
                )}
              >
                {methodIcon(method)}
                <span>{methodLabel(method)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div data-motion="form-field" className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${baseId}-email`}>
            {labels.emailLabel}{" "}
            {contactMethod !== "email" ? (
              <span className="text-text-faint text-xs font-normal">
                ({labels.emailOptional})
              </span>
            ) : null}
          </Label>
          <Input
            id={`${baseId}-email`}
            name="email"
            type="email"
            dir="ltr"
            required={contactMethod === "email"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={labels.emailPlaceholder}
            aria-invalid={Boolean(fieldErrors.email)}
            disabled={busy}
          />
          {fieldErrors.email ? (
            <p role="alert" className="text-small text-error">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${baseId}-business`}>{labels.businessLabel}</Label>
          <Input
            id={`${baseId}-business`}
            name="business_name"
            maxLength={150}
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder={labels.businessPlaceholder}
            disabled={busy}
          />
        </div>
      </div>

      <div data-motion="form-field" className="space-y-2">
        <Label htmlFor={`${baseId}-package`}>{labels.packageLabel}</Label>
        <Select
          id={`${baseId}-package`}
          name="package_slug"
          value={packageSlug}
          onChange={(e) => setPackageSlug(e.target.value)}
          aria-invalid={Boolean(fieldErrors.package_slug)}
          disabled={busy}
        >
          <option value={CUSTOM_PACKAGE_SLUG}>{labels.customPackageOption}</option>
          {packages.map((pkg) => (
            <option key={pkg.slug} value={pkg.slug}>
              {pkg.label}
            </option>
          ))}
        </Select>
        {fieldErrors.package_slug ? (
          <p role="alert" className="text-small text-error">
            {fieldErrors.package_slug}
          </p>
        ) : null}
      </div>

      <div data-motion="form-field" className="space-y-2">
        <Label htmlFor={`${baseId}-message`}>{labels.messageLabel}</Label>
        <Textarea
          id={`${baseId}-message`}
          name="message"
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={labels.messagePlaceholder}
          aria-invalid={Boolean(fieldErrors.message)}
          disabled={busy}
          className="min-h-28"
        />
        {fieldErrors.message ? (
          <p role="alert" className="text-small text-error">
            {fieldErrors.message}
          </p>
        ) : null}
      </div>

      {formError ? (
        <div
          role="alert"
          className="border-error/40 bg-error/10 text-small text-error flex flex-wrap items-center justify-between gap-2 rounded-(--radius-md) border px-4 py-3"
        >
          <span>{formError}</span>
          {canRetry ? (
            <button
              type="submit"
              disabled={busy}
              className="text-text cursor-pointer font-semibold underline underline-offset-4 transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {labels.retrySubmit}
            </button>
          ) : null}
        </div>
      ) : null}

      <div data-motion="form-field">
        <Button
          type="submit"
          size="lg"
          disabled={busy}
          data-motion="magnetic"
          className="w-full"
        >
          <span>{busy ? labels.submitting : labels.submit}</span>
          <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </Button>
      </div>

      <p
        data-motion="form-field"
        className="text-text-muted text-center text-xs leading-relaxed"
      >
        {labels.privacyNotice}
      </p>
    </form>
  );
}
