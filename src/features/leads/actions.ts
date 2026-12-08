"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/session";
import { LEAD_STATUSES } from "@/features/leads/queries";
import { verifySameOrigin } from "@/lib/security/request";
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

export async function updateLeadStatusAction(
  leadId: string,
  status: LeadStatus
): Promise<LeadActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = updateLeadStatusSchema.safeParse({ leadId, status });
  if (!parsed.success) {
    return { ok: false, message: "بيانات تحديث الحالة غير صالحة." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { ok: false, message: "تعذر تحديث حالة الطلب." };
  }

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  return { ok: true, message: "تم الحفظ" };
}

export async function updateLeadNotesAction(
  leadId: string,
  adminNotes: string
): Promise<LeadActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = updateLeadNotesSchema.safeParse({ leadId, adminNotes });
  if (!parsed.success) {
    return { ok: false, message: "محتوى الملاحظات غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("leads")
    .update({
      admin_notes: parsed.data.adminNotes.length > 0 ? parsed.data.adminNotes : null,
    })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { ok: false, message: "تعذر حفظ الملاحظات." };
  }

  revalidatePath("/admin/leads");
  return { ok: true, message: "تم الحفظ" };
}

export async function deleteLeadAction(leadId: string): Promise<LeadActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = deleteLeadSchema.safeParse(leadId);
  if (!parsed.success) {
    return { ok: false, message: "معرف الطلب غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("leads").delete().eq("id", parsed.data);

  if (error) {
    return { ok: false, message: "تعذر حذف الطلب." };
  }

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  return { ok: true, message: "تم حذف الطلب" };
}
