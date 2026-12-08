"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionResult } from "@/features/admin/actions/packages";
import {
  entityIdSchema,
  faqInputSchema,
  reorderIdsSchema,
  type FaqInput,
} from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveFaqAction(input: FaqInput): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = faqInputSchema.safeParse(input);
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
    ? await supabase.from("faqs").update(payload).eq("id", id).select("id").single()
    : await supabase.from("faqs").insert(payload).select("id").single();

  if (error || !data) {
    return { ok: false, message: "تعذر حفظ السؤال." };
  }

  invalidateContentTag(CONTENT_TAGS.faqs);
  revalidatePath("/admin/faq");
  return { ok: true, message: "تم الحفظ", savedId: data.id };
}

export async function deleteFaqAction(id: string): Promise<AdminActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, message: "معرف غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("faqs").delete().eq("id", parsedId.data);

  if (error) {
    return { ok: false, message: "تعذر حذف السؤال." };
  }

  invalidateContentTag(CONTENT_TAGS.faqs);
  revalidatePath("/admin/faq");
  return { ok: true, message: "تم الحفظ" };
}

export async function reorderFaqsAction(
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
    parsed.data.map((faqId, index) =>
      supabase
        .from("faqs")
        .update({ sort_order: index + 1, updated_by: session.userId })
        .eq("id", faqId)
    )
  );

  if (results.some((res) => Boolean(res.error))) {
    return { ok: false, message: "تعذر حفظ الترتيب." };
  }

  invalidateContentTag(CONTENT_TAGS.faqs);
  revalidatePath("/admin/faq");
  return { ok: true, message: "تم الحفظ" };
}
