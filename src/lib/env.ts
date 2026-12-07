import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

const serverEnvSchema = z
  .object({
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    GITHUB_TOKEN: z.string().min(1),
    GITHUB_USERNAME: z.string().min(1),
    UPSTASH_REDIS_REST_URL: z.url(),
    UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
    CRON_SECRET: z.string().min(16),
    NOTIFICATION_PROVIDER: z.enum(["telegram", "gmail", "none"]).default("telegram"),
    TELEGRAM_BOT_TOKEN: z.string().min(1).optional(),
    TELEGRAM_CHAT_ID: z.string().min(1).optional(),
    GMAIL_USER: z.email().optional(),
    GMAIL_APP_PASSWORD: z.string().min(1).optional(),
    NOTIFICATION_TO_EMAIL: z.email().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NOTIFICATION_PROVIDER === "telegram") {
      if (!data.TELEGRAM_BOT_TOKEN) {
        ctx.addIssue({
          code: "custom",
          path: ["TELEGRAM_BOT_TOKEN"],
          message: "Required when NOTIFICATION_PROVIDER is 'telegram'.",
        });
      }
      if (!data.TELEGRAM_CHAT_ID) {
        ctx.addIssue({
          code: "custom",
          path: ["TELEGRAM_CHAT_ID"],
          message: "Required when NOTIFICATION_PROVIDER is 'telegram'.",
        });
      }
    }

    if (data.NOTIFICATION_PROVIDER === "gmail") {
      if (!data.GMAIL_USER) {
        ctx.addIssue({
          code: "custom",
          path: ["GMAIL_USER"],
          message: "Required when NOTIFICATION_PROVIDER is 'gmail'.",
        });
      }
      if (!data.GMAIL_APP_PASSWORD) {
        ctx.addIssue({
          code: "custom",
          path: ["GMAIL_APP_PASSWORD"],
          message: "Required when NOTIFICATION_PROVIDER is 'gmail'.",
        });
      }
      if (!data.NOTIFICATION_TO_EMAIL) {
        ctx.addIssue({
          code: "custom",
          path: ["NOTIFICATION_TO_EMAIL"],
          message: "Required when NOTIFICATION_PROVIDER is 'gmail'.",
        });
      }
    }
  });

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedClientEnv: ClientEnv | null = null;
let cachedServerEnv: ServerEnv | null = null;

function formatZodIssues(issues: z.core.$ZodIssue[]): string {
  return issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("; ");
}

function emptyToUndefined(value: string | undefined): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getClientEnv(): ClientEnv {
  if (cachedClientEnv) {
    return cachedClientEnv;
  }

  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid or missing public environment variables: ${formatZodIssues(parsed.error.issues)}`
    );
  }

  cachedClientEnv = parsed.data;
  return cachedClientEnv;
}

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser.");
  }

  if (cachedServerEnv) {
    return cachedServerEnv;
  }

  const parsed = serverEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
    GITHUB_USERNAME: process.env.GITHUB_USERNAME,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    CRON_SECRET: process.env.CRON_SECRET,
    NOTIFICATION_PROVIDER: emptyToUndefined(process.env.NOTIFICATION_PROVIDER),
    TELEGRAM_BOT_TOKEN: emptyToUndefined(process.env.TELEGRAM_BOT_TOKEN),
    TELEGRAM_CHAT_ID: emptyToUndefined(process.env.TELEGRAM_CHAT_ID),
    GMAIL_USER: emptyToUndefined(process.env.GMAIL_USER),
    GMAIL_APP_PASSWORD: emptyToUndefined(process.env.GMAIL_APP_PASSWORD),
    NOTIFICATION_TO_EMAIL: emptyToUndefined(process.env.NOTIFICATION_TO_EMAIL),
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid or missing server environment variables: ${formatZodIssues(parsed.error.issues)}`
    );
  }

  cachedServerEnv = parsed.data;
  return cachedServerEnv;
}

export function validateEnv(): { client: ClientEnv; server: ServerEnv } {
  return {
    client: getClientEnv(),
    server: getServerEnv(),
  };
}

// Enforce strict build-time check when explicitly enabled or in CI/Vercel production builds
if (
  process.env.SKIP_ENV_VALIDATION !== "true" &&
  (process.env.VERCEL === "1" || process.env.CI === "true")
) {
  validateEnv();
}
