import { z } from "zod";

export const CONTACT_METHODS = ["whatsapp", "call", "email"] as const;
export const CONTACT_LOCALES = ["ar", "en"] as const;
export const CUSTOM_PACKAGE_SLUG = "custom";

const EGYPTIAN_PHONE_REGEX = /^(?:\+?20|0020|0)(1[0125]\d{8})$/;
const PACKAGE_SLUG_REGEX = /^[a-z0-9-]+$/;

export function normalizeEgyptianPhone(raw: string): string | null {
  const compact = raw.replace(/[\s()-]+/g, "");
  const match = EGYPTIAN_PHONE_REGEX.exec(compact);
  if (!match || !match[1]) {
    return null;
  }
  return `+20${match[1]}`;
}

// Single shared Zod schema for client form and server action validation.
export const contactSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    phone: z
      .string()
      .trim()
      .transform((val, ctx) => {
        const normalized = normalizeEgyptianPhone(val);
        if (!normalized) {
          ctx.addIssue({
            code: "custom",
            message: "Invalid Egyptian phone number.",
          });
          return z.NEVER;
        }
        return normalized;
      }),
    contact_method: z.enum(CONTACT_METHODS),
    email: z.union([z.email().trim().max(254), z.literal("")]).optional(),
    business_name: z.string().trim().max(150).optional().or(z.literal("")),
    package_slug: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .regex(PACKAGE_SLUG_REGEX, "Invalid package selection."),
    message: z.string().trim().max(1000).optional().or(z.literal("")),
    website: z.string().max(0).optional(), // Hidden honeypot field
    locale: z.enum(CONTACT_LOCALES).default("ar"),
  })
  .superRefine((data, ctx) => {
    if (data.contact_method === "email" && (!data.email || data.email.length === 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Email is required when email contact is selected.",
      });
    }
  });

export type ContactFormValues = z.input<typeof contactSchema>;
export type ContactFormInput = z.output<typeof contactSchema>;

const packageQuerySchema = z.string().trim().min(1).max(100).regex(PACKAGE_SLUG_REGEX);

// Validates ?package=<slug> against an allowlist of active DB package slugs + "custom".
export function resolveAllowedPackageSlug(
  rawSlug: unknown,
  allowedPackageSlugs: readonly string[]
): string {
  const parsed = packageQuerySchema.safeParse(rawSlug);
  if (!parsed.success) {
    return CUSTOM_PACKAGE_SLUG;
  }

  const allowlist = new Set<string>([CUSTOM_PACKAGE_SLUG, ...allowedPackageSlugs]);
  return allowlist.has(parsed.data) ? parsed.data : CUSTOM_PACKAGE_SLUG;
}
