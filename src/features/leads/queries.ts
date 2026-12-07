import "server-only";
import { requireAdmin } from "@/features/auth/session";
import type { Database } from "@/types/database";

export type LeadRecord = Database["public"]["Tables"]["leads"]["Row"];

// TODO: Implement admin-only Supabase queries for listing and inspecting leads.
export async function getAdminLeads(): Promise<LeadRecord[]> {
  await requireAdmin();
  return [];
}
