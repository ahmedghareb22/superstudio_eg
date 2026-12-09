import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getClientEnv } from "@/lib/env";
import { isPreviewEnvironment } from "@/lib/security/headers";
import type { Database } from "@/types/database";

// Server-side Supabase client bound to Next.js request cookies.
export async function createSupabaseServerClient() {
  const [cookieStore, reqHeaders] = await Promise.all([cookies(), headers()]);
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = getClientEnv();

  const forwardedProto = reqHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const originHeader = reqHeaders.get("origin") ?? "";
  const isHttps =
    forwardedProto === "https" ||
    originHeader.startsWith("https://") ||
    (process.env.APP_URL?.startsWith("https://") ?? false) ||
    process.env.NODE_ENV === "production";
  const isIframePreview =
    reqHeaders.get("sec-fetch-dest") === "iframe" || isPreviewEnvironment();

  return createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, {
                ...options,
                httpOnly: true,
                secure: isHttps,
                sameSite: isHttps && isIframePreview ? "none" : "lax",
                ...(isHttps && isIframePreview ? { partitioned: true } : {}),
              });
            });
          } catch {
            // Cookie writes are ignored when invoked from a Server Component.
          }
        },
      },
    }
  );
}
