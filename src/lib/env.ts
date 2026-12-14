import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().min(1).optional(),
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

function normalizeOptionalSiteUrl(value: string | undefined): string | undefined {
  const trimmed = emptyToUndefined(value);
  if (!trimmed) {
    return undefined;
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return z.url().safeParse(withProtocol).success ? withProtocol : undefined;
}

export function getClientEnv(): ClientEnv {
  if (cachedClientEnv) {
    return cachedClientEnv;
  }

  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: normalizeOptionalSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: emptyToUndefined(
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: emptyToUndefined(
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ),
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

export function getSupabaseAdminEnv(): {
  NEXT_PUBLIC_SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
} {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser.");
  }
  const parsed = z
    .object({
      NEXT_PUBLIC_SUPABASE_URL: z.url(),
      SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    })
    .safeParse({
      NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_URL),
      SUPABASE_SERVICE_ROLE_KEY: emptyToUndefined(process.env.SUPABASE_SERVICE_ROLE_KEY),
    });

  if (!parsed.success) {
    throw new Error(
      `Missing Supabase admin environment variables: ${formatZodIssues(parsed.error.issues)}`
    );
  }
  return parsed.data;
}

export function getUpstashEnv(): {
  UPSTASH_REDIS_REST_URL: string;
  UPSTASH_REDIS_REST_TOKEN: string;
} {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser.");
  }
  const parsed = z
    .object({
      UPSTASH_REDIS_REST_URL: z.url(),
      UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
    })
    .safeParse({
      UPSTASH_REDIS_REST_URL: emptyToUndefined(process.env.UPSTASH_REDIS_REST_URL),
      UPSTASH_REDIS_REST_TOKEN: emptyToUndefined(process.env.UPSTASH_REDIS_REST_TOKEN),
    });

  if (!parsed.success) {
    throw new Error(
      `Missing Upstash Redis environment variables: ${formatZodIssues(parsed.error.issues)}`
    );
  }
  return parsed.data;
}

export function getGitHubEnv(): {
  GITHUB_TOKEN: string;
  GITHUB_USERNAME: string;
} {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser.");
  }
  const parsed = z
    .object({
      GITHUB_TOKEN: z.string().min(1),
      GITHUB_USERNAME: z.string().min(1),
    })
    .safeParse({
      GITHUB_TOKEN: emptyToUndefined(process.env.GITHUB_TOKEN),
      GITHUB_USERNAME: emptyToUndefined(process.env.GITHUB_USERNAME),
    });

  if (!parsed.success) {
    throw new Error(
      `Missing GitHub environment variables: ${formatZodIssues(parsed.error.issues)}`
    );
  }
  return parsed.data;
}

export function getCronSecretEnv(): { CRON_SECRET: string } {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser.");
  }
  const parsed = z
    .object({
      CRON_SECRET: z.string().min(16),
    })
    .safeParse({
      CRON_SECRET: emptyToUndefined(process.env.CRON_SECRET),
    });

  if (!parsed.success) {
    throw new Error(
      `Missing CRON_SECRET environment variable: ${formatZodIssues(parsed.error.issues)}`
    );
  }
  return parsed.data;
}

export function getNotificationEnv(): {
  NOTIFICATION_PROVIDER: "telegram" | "gmail" | "none";
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  GMAIL_USER?: string;
  GMAIL_APP_PASSWORD?: string;
  NOTIFICATION_TO_EMAIL?: string;
} {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser.");
  }
  const parsed = z
    .object({
      NOTIFICATION_PROVIDER: z.enum(["telegram", "gmail", "none"]).default("telegram"),
      TELEGRAM_BOT_TOKEN: z.string().min(1).optional(),
      TELEGRAM_CHAT_ID: z.string().min(1).optional(),
      GMAIL_USER: z.email().optional(),
      GMAIL_APP_PASSWORD: z.string().min(1).optional(),
      NOTIFICATION_TO_EMAIL: z.email().optional(),
    })
    .parse({
      NOTIFICATION_PROVIDER: emptyToUndefined(process.env.NOTIFICATION_PROVIDER),
      TELEGRAM_BOT_TOKEN: emptyToUndefined(process.env.TELEGRAM_BOT_TOKEN),
      TELEGRAM_CHAT_ID: emptyToUndefined(process.env.TELEGRAM_CHAT_ID),
      GMAIL_USER: emptyToUndefined(process.env.GMAIL_USER),
      GMAIL_APP_PASSWORD: emptyToUndefined(process.env.GMAIL_APP_PASSWORD),
      NOTIFICATION_TO_EMAIL: emptyToUndefined(process.env.NOTIFICATION_TO_EMAIL),
    });

  return parsed;
}

export function validateEnv(): { client: ClientEnv; server: ServerEnv } {
  return {
    client: getClientEnv(),
    server: getServerEnv(),
  };
}

export function hasSupabasePublicEnv(): boolean {
  const url = emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anon = emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!url || !anon) return false;
  return z.url().safeParse(url).success;
}

export function hasSupabaseAdminEnv(): boolean {
  return (
    hasSupabasePublicEnv() &&
    Boolean(emptyToUndefined(process.env.SUPABASE_SERVICE_ROLE_KEY))
  );
}

export function hasUpstashEnv(): boolean {
  const url = emptyToUndefined(process.env.UPSTASH_REDIS_REST_URL);
  const token = emptyToUndefined(process.env.UPSTASH_REDIS_REST_TOKEN);
  if (!url || !token) return false;
  return z.url().safeParse(url).success;
}

export function hasGitHubEnv(): boolean {
  return Boolean(
    emptyToUndefined(process.env.GITHUB_TOKEN) &&
    emptyToUndefined(process.env.GITHUB_USERNAME)
  );
}

export function isIndexingAllowed(): boolean {
  return emptyToUndefined(process.env.ALLOW_INDEXING)?.toLowerCase() === "true";
}

export function getGoogleSiteVerification(): string | undefined {
  return emptyToUndefined(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
}
