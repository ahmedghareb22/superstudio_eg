"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionResult } from "@/features/admin/actions/packages";
import {
  entityIdSchema,
  processStepInputSchema,
  reorderIdsSchema,
  type ProcessStepInput,
} from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveProcessStepAction(
  input: ProcessStepInput
): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = processStepInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "تحقق من البيانات المدخلة.",
    };
  }

  const { id, ...fields } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const payload = { ...fields, updated_by: session.userId };

  const { data, error } = id
    ? await supabase
        .from("process_steps")
        .update(payload)
        .eq("id", id)
        .select("id")
        .single()
    : await supabase.from("process_steps").insert(payload).select("id").single();

  if (error || !data) {
    return { ok: false, message: "تعذر حفظ خطوة العمل." };
  }

  invalidateContentTag(CONTENT_TAGS.process);
  revalidatePath("/admin/process");
  return { ok: true, message: "تم الحفظ", savedId: data.id };
}

export async function deleteProcessStepAction(id: string): Promise<AdminActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, message: "معرف غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("process_steps").delete().eq("id", parsedId.data);

  if (error) {
    return { ok: false, message: "تعذر حذف الخطوة." };
  }

  invalidateContentTag(CONTENT_TAGS.process);
  revalidatePath("/admin/process");
  return { ok: true, message: "تم الحفظ" };
}

export async function reorderProcessStepsAction(
  orderedIds: string[]
): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = reorderIdsSchema.safeParse(orderedIds);
  if (!parsed.success) {
    return { ok: false, message: "ترتيب غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const results = await Promise.all(
    parsed.data.map((stepId, index) =>
      supabase
        .from("process_steps")
        .update({ sort_order: index + 1, updated_by: session.userId })
        .eq("id", stepId)
    )
  );

  if (results.some((res) => Boolean(res.error))) {
    return { ok: false, message: "تعذر حفظ الترتيب." };
  }

  invalidateContentTag(CONTENT_TAGS.process);
  revalidatePath("/admin/process");
  return { ok: true, message: "تم الحفظ" };
}
