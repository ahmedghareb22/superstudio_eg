import { z } from "zod";
import { REGISTERED_CONTENT_KEY_SET } from "@/config/content-keys";
import { SERVICE_ICON_KEY_SET } from "@/config/service-icons";
import { sanitizeHttpUrl } from "@/lib/security/sanitize";

const SLUG_REGEX = /^[a-z0-9-]+$/;

function optionalHttpUrlSchema() {
  return z
    .string()
    .trim()
    .max(300)
    .transform((val, ctx) => {
      if (val.length === 0) return "";
      const clean = sanitizeHttpUrl(val);
      if (!clean) {
        ctx.addIssue({
          code: "custom",
          message: "الرابط يجب أن يبدأ بـ http:// أو https://",
        });
        return z.NEVER;
      }
      return clean;
    });
}

const cleanStringList = z
  .array(z.string().trim().max(240))
  .max(30)
  .transform((items) => items.filter((item) => item.length > 0));

export const packageInputSchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(SLUG_REGEX, "Slug غير صالح"),
  type: z.enum(["one_time", "monthly", "single", "websites"]),
  name_ar: z.string().trim().min(1).max(120),
  name_en: z.string().trim().min(1).max(120),
  tagline_ar: z.string().trim().max(240).default(""),
  tagline_en: z.string().trim().max(240).default(""),
  price: z.coerce.number().min(0).max(1_000_000),
  original_price: z.union([
    z.literal("").transform(() => null),
    z.null(),
    z.coerce.number().min(0).max(1_000_000),
  ]),
  is_starting_from: z.boolean().default(false),
  is_popular: z.boolean().default(false),
  features_ar: cleanStringList,
  features_en: cleanStringList,
  bonus_ar: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v : null)),
  bonus_en: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v : null)),
  note_ar: z
    .string()
    .trim()
    .max(400)
    .optional()
    .transform((v) => (v ? v : null)),
  note_en: z
    .string()
    .trim()
    .max(400)
    .optional()
    .transform((v) => (v ? v : null)),
  cta_label_ar: z.string().trim().min(1).max(80),
  cta_label_en: z.string().trim().min(1).max(80),
  active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const serviceInputSchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(SLUG_REGEX, "Slug غير صالح"),
  icon_key: z
    .string()
    .trim()
    .refine((val) => SERVICE_ICON_KEY_SET.has(val), "أيقونة غير مسموحة"),
  title_ar: z.string().trim().min(1).max(120),
  title_en: z.string().trim().min(1).max(120),
  description_ar: z.string().trim().max(600).default(""),
  description_en: z.string().trim().max(600).default(""),
  active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const processStepInputSchema = z.object({
  id: z.uuid().optional(),
  title_ar: z.string().trim().min(1).max(120),
  title_en: z.string().trim().min(1).max(120),
  description_ar: z.string().trim().max(600).default(""),
  description_en: z.string().trim().max(600).default(""),
  active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const faqInputSchema = z.object({
  id: z.uuid().optional(),
  question_ar: z.string().trim().min(1).max(240),
  question_en: z.string().trim().min(1).max(240),
  answer_ar: z.string().trim().min(1).max(1500),
  answer_en: z.string().trim().min(1).max(1500),
  active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const siteContentBatchSchema = z.array(
  z.object({
    key: z
      .string()
      .trim()
      .refine((k) => REGISTERED_CONTENT_KEY_SET.has(k), "مفتاح نص غير مسجل"),
    value_ar: z.string().trim().max(2000),
    value_en: z.string().trim().max(2000),
  })
);

export const siteSettingsInputSchema = z.object({
  brand_name: z.string().trim().min(1).max(120),
  whatsapp_number: z.string().trim().max(30),
  contact_email: z.union([z.literal(""), z.email().trim().max(254)]),
  phone: z.string().trim().max(30),
  facebook_url: optionalHttpUrlSchema(),
  instagram_url: optionalHttpUrlSchema(),
  tiktok_url: optionalHttpUrlSchema(),
  youtube_url: optionalHttpUrlSchema(),
  address_ar: z.string().trim().max(200),
  address_en: z.string().trim().max(200),
  working_hours_ar: z.string().trim().max(200),
  working_hours_en: z.string().trim().max(200),
  default_seo_title_ar: z.string().trim().max(160),
  default_seo_title_en: z.string().trim().max(160),
  default_seo_description_ar: z.string().trim().max(320),
  default_seo_description_en: z.string().trim().max(320),
  show_whatsapp_button: z.boolean(),
});

export const reorderIdsSchema = z.array(z.uuid()).min(1).max(200);
export const entityIdSchema = z.uuid();

export const projectInputSchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(SLUG_REGEX, "Slug غير صالح"),
  source: z.enum(["github", "manual"]).default("manual"),
  status: z.enum(["draft", "published"]).default("draft"),
  title_ar: z.string().trim().max(160).default(""),
  title_en: z.string().trim().max(160).default(""),
  description_ar: z.string().trim().max(2000).default(""),
  description_en: z.string().trim().max(2000).default(""),
  tags: cleanStringList,
  live_url: optionalHttpUrlSchema().transform((v) => (v ? v : null)),
  github_repo: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((v) => (v ? v : null)),
  github_url: optionalHttpUrlSchema().transform((v) => (v ? v : null)),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const githubImportReposSchema = z
  .array(
    z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/)
  )
  .min(1)
  .max(25);

export type PackageInput = z.input<typeof packageInputSchema>;
export type ServiceInput = z.input<typeof serviceInputSchema>;
export type ProcessStepInput = z.input<typeof processStepInputSchema>;
export type FaqInput = z.input<typeof faqInputSchema>;
export type SiteSettingsInput = z.input<typeof siteSettingsInputSchema>;
export type ProjectInput = z.input<typeof projectInputSchema>;
