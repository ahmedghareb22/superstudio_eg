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

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

// Non-redirecting admin check for login page redirection.
export async function getOptionalAdminSession(): Promise<AdminSession | null> {
  if (!hasSupabasePublicEnv()) {
    return null;
  }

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
}

// Verifies server-validated user via supabase.auth.getUser() and checks admin_profiles role.
export async function requireAdmin(): Promise<AdminSession> {
  if (!hasSupabasePublicEnv()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Supabase environment variables are required in production.");
    }
    redirect("/admin/login");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    console.warn("Admin session missing or expired; redirecting to login.");
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("user_id, role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    console.warn("Authenticated user lacks admin_profiles authorization.", {
      userId: user.id,
    });
    redirect("/admin/login");
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    role: profile.role,
  };
}
