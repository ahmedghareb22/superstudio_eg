import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getClientEnv, hasSupabasePublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

// Cookie-free public anon client safe for unstable_cache and static/ISR rendering.
export function createSupabasePublicClient(): SupabaseClient<Database> | null {
  if (!hasSupabasePublicEnv()) {
    return null;
  }

  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = getClientEnv();
  return createClient<Database>(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
