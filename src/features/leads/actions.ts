"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/session";
import { LEAD_STATUSES } from "@/features/leads/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LeadStatus } from "@/types/database";

const updateLeadStatusSchema = z.object({
  leadId: z.uuid(),
  status: z.enum(LEAD_STATUSES),
});

const updateLeadNotesSchema = z.object({
  leadId: z.uuid(),
  adminNotes: z.string().trim().max(2000),
});

const deleteLeadSchema = z.uuid();

export interface LeadActionResult {
  ok: boolean;
  message: string;
}

// Admin-only action: update lead status (new | contacted | won | lost).
// TODO: Add server-side audit logging for admin lead mutations.
export async function updateLeadStatusAction(
  leadId: string,
  status: LeadStatus
): Promise<LeadActionResult> {
  await requireAdmin();

  const parsed = updateLeadStatusSchema.safeParse({ leadId, status });
  if (!parsed.success) {
    return { ok: false, message: "Invalid lead status update request." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { ok: false, message: "Failed to update lead status." };
  }

  revalidatePath("/admin/leads");
  return { ok: true, message: "Lead status updated." };
}

// Admin-only action: update internal admin_notes for a lead.
export async function updateLeadNotesAction(
  leadId: string,
  adminNotes: string
): Promise<LeadActionResult> {
  await requireAdmin();

  const parsed = updateLeadNotesSchema.safeParse({ leadId, adminNotes });
  if (!parsed.success) {
    return { ok: false, message: "Invalid admin notes input." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("leads")
    .update({
      admin_notes: parsed.data.adminNotes.length > 0 ? parsed.data.adminNotes : null,
    })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { ok: false, message: "Failed to update admin notes." };
  }

  revalidatePath("/admin/leads");
  return { ok: true, message: "Admin notes saved." };
}

// Admin-only action: permanently delete a lead for privacy compliance.
export async function deleteLeadAction(leadId: string): Promise<LeadActionResult> {
  await requireAdmin();

  const parsed = deleteLeadSchema.safeParse(leadId);
  if (!parsed.success) {
    return { ok: false, message: "Invalid lead identifier." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("leads").delete().eq("id", parsed.data);

  if (error) {
    return { ok: false, message: "Failed to delete lead." };
  }

  revalidatePath("/admin/leads");
  return { ok: true, message: "Lead deleted." };
}
