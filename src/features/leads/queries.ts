import "server-only";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database, LeadStatus } from "@/types/database";

export type LeadRecord = Database["public"]["Tables"]["leads"]["Row"];

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export const leadStatusSchema = z.enum(LEAD_STATUSES);

const uuidSchema = z.uuid();

// Admin-only query: lists leads newest first, optionally filtered by status.
export async function getAdminLeads(status?: LeadStatus): Promise<LeadRecord[]> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();

    let query = supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }
    return data;
  } catch {
    return [];
  }
}

// Admin-only query: fetches a single lead by UUID.
export async function getAdminLeadById(leadId: string): Promise<LeadRecord | null> {
  await requireAdmin();
  const parsedId = uuidSchema.safeParse(leadId);
  if (!parsedId.success) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("id", parsedId.data)
      .maybeSingle();

    if (error || !data) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

// Pure contact link helpers for the admin dashboard (no pre-filled personal data).
export function buildLeadTelHref(normalizedPhone: string): string {
  const digits = normalizedPhone.replace(/[^+\d]/g, "");
  return `tel:${digits}`;
}

export function buildLeadWhatsAppHref(normalizedPhone: string): string {
  const digits = normalizedPhone.replace(/\D/g, "");
  const greeting = encodeURIComponent("Hello from Super Studio EG");
  return `https://wa.me/${digits}?text=${greeting}`;
}
