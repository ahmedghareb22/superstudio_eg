import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminRole } from "@/types/database";

export interface AdminSession {
  userId: string;
  email: string | null;
  role: AdminRole;
}

// Returns the server-validated Supabase user, or null if unauthenticated.
export async function getSession() {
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

// Verifies server-validated user via supabase.auth.getUser() and checks admin_profiles role.
export async function requireAdmin(): Promise<AdminSession> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    // TODO: Log unauthorized access attempt server-side without leaking sensitive details.
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("user_id, role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    // TODO: Log forbidden admin access attempt server-side and handle non-admin users cleanly.
    redirect("/admin/login");
  }

  // TODO: Verify MFA/TOTP assurance level (aal2) when enforced in Supabase Auth.
  return {
    userId: user.id,
    email: user.email ?? null,
    role: profile.role,
  };
}
