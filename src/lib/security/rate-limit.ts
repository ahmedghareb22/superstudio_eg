import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getUpstashEnv, hasUpstashEnv } from "@/lib/env";

export type RateLimitScope = "contact" | "login";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

const MAX_MEMORY_BUCKETS = 5_000;
const PROD_MISSING_UPSTASH_LIMIT = 3;
const PROD_MISSING_UPSTASH_WINDOW_MS = 10 * 60 * 1000;

let cachedLimiters: Record<RateLimitScope, Ratelimit> | null = null;
let loggedMissingUpstashProdError = false;
const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

function pruneMemoryBuckets(now: number): void {
  for (const [key, entry] of memoryBuckets) {
    if (entry.resetAt <= now) {
      memoryBuckets.delete(key);
    }
  }

  while (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
    const oldestKey = memoryBuckets.keys().next().value;
    if (oldestKey === undefined) break;
    memoryBuckets.delete(oldestKey);
  }
}

function checkMemoryRateLimit(
  scope: RateLimitScope,
  identifier: string,
  strictProdFallback = false
): RateLimitResult {
  const limit = strictProdFallback ? PROD_MISSING_UPSTASH_LIMIT : 5;
  const windowMs = strictProdFallback
    ? PROD_MISSING_UPSTASH_WINDOW_MS
    : scope === "contact"
      ? 10 * 60 * 1000
      : 15 * 60 * 1000;
  const key = `${scope}:${identifier}`;
  const now = Date.now();
  const existing = memoryBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    if (existing) {
      memoryBuckets.delete(key);
    }
    if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
      pruneMemoryBuckets(now);
    }
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, limit, remaining: limit - 1, reset: now + windowMs };
  }

  if (existing.count >= limit) {
    return { success: false, limit, remaining: 0, reset: existing.resetAt };
  }

  existing.count += 1;
  return {
    success: true,
    limit,
    remaining: Math.max(0, limit - existing.count),
    reset: existing.resetAt,
  };
}

function getLimiters(): Record<RateLimitScope, Ratelimit> {
  if (cachedLimiters) {
    return cachedLimiters;
  }

  const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = getUpstashEnv();
  const redis = new Redis({
    url: UPSTASH_REDIS_REST_URL,
    token: UPSTASH_REDIS_REST_TOKEN,
  });

  cachedLimiters = {
    contact: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "10 m"),
      prefix: "ratelimit:contact",
      analytics: true,
    }),
    login: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      prefix: "ratelimit:login",
      analytics: true,
    }),
  };

  return cachedLimiters;
}

export async function checkRateLimit(
  scope: RateLimitScope,
  identifier: string
): Promise<RateLimitResult> {
  const isVercelProduction = process.env.VERCEL_ENV === "production";

  if (!hasUpstashEnv()) {
    if (isVercelProduction) {
      if (!loggedMissingUpstashProdError) {
        loggedMissingUpstashProdError = true;
        console.error(
          "Rate limit misconfiguration: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required in production. Using strict per-instance fallback (3 requests / 10m)."
        );
      }
      return checkMemoryRateLimit(scope, identifier, true);
    }
    return checkMemoryRateLimit(scope, identifier, false);
  }

  try {
    const limiter = getLimiters()[scope];
    const result = await limiter.limit(identifier);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
    };
  } catch {
    // Fall back to bounded in-memory throttling if Redis is temporarily unreachable
    return checkMemoryRateLimit(scope, identifier, isVercelProduction);
  }
}
