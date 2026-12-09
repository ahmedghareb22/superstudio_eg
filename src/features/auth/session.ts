import "server-only";
import { redirect } from "next/navigation";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminRole } from "@/types/database";

export interface AdminSession {
  userId: string;
  email: string | null;
  role: AdminRole;
}

// Returns the server-validated Supabase user, or null if unauthenticated / unconfigured.
export async function getSession() {
  if (!hasSupabasePublicEnv()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

// Non-redirecting admin check for login page redirection.
export async function getOptionalAdminSession(): Promise<AdminSession | null> {
  if (!hasSupabasePublicEnv()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("user_id, role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return null;
    }

    return {
      userId: user.id,
      email: user.email ?? null,
      role: profile.role,
    };
  } catch {
    return null;
  }
}

// Verifies server-validated user via supabase.auth.getUser() and checks admin_profiles role.
export async function requireAdmin(): Promise<AdminSession> {
  if (!hasSupabasePublicEnv()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Supabase environment variables are required in production.");
    }
    redirect("/admin/login");
  }

  let verifiedUserId: string | null = null;
  let verifiedUserEmail: string | null = null;
  let verifiedRole: AdminRole | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      console.warn("Admin session missing or expired; redirecting to login.");
    } else {
      const { data: profile, error: profileError } = await supabase
        .from("admin_profiles")
        .select("user_id, role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError || !profile) {
        console.warn("Authenticated user lacks admin_profiles authorization.", {
          userId: user.id,
        });
      } else {
        verifiedUserId = user.id;
        verifiedUserEmail = user.email ?? null;
        verifiedRole = profile.role;
      }
    }
  } catch (err) {
    console.warn("Admin session verification failed; redirecting to login.", {
      reason: err instanceof Error ? err.message : "Unknown error",
    });
  }

  if (!verifiedUserId || !verifiedRole) {
    redirect("/admin/login");
  }

  return {
    userId: verifiedUserId,
    email: verifiedUserEmail,
    role: verifiedRole,
  };
}
