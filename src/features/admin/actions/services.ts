"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionResult } from "@/features/admin/actions/packages";
import {
  entityIdSchema,
  reorderIdsSchema,
  serviceInputSchema,
  type ServiceInput,
} from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveServiceAction(input: ServiceInput): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = serviceInputSchema.safeParse(input);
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
    ? await supabase.from("services").update(payload).eq("id", id).select("id").single()
    : await supabase.from("services").insert(payload).select("id").single();

  if (error || !data) {
    console.error("Failed to save service", { code: error?.code });
    return { ok: false, message: "تعذر حفظ الخدمة. تأكد من عدم تكرار الـ Slug." };
  }

  invalidateContentTag(CONTENT_TAGS.services);
  revalidatePath("/admin/services");
  return { ok: true, message: "تم الحفظ", savedId: data.id };
}

export async function deleteServiceAction(id: string): Promise<AdminActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, message: "معرف الخدمة غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("services").delete().eq("id", parsedId.data);

  if (error) {
    return { ok: false, message: "تعذر حذف الخدمة." };
  }

  invalidateContentTag(CONTENT_TAGS.services);
  revalidatePath("/admin/services");
  return { ok: true, message: "تم الحفظ" };
}

export async function reorderServicesAction(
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
    parsed.data.map((serviceId, index) =>
      supabase
        .from("services")
        .update({ sort_order: index + 1, updated_by: session.userId })
        .eq("id", serviceId)
    )
  );

  if (results.some((res) => Boolean(res.error))) {
    return { ok: false, message: "تعذر حفظ الترتيب." };
  }

  invalidateContentTag(CONTENT_TAGS.services);
  revalidatePath("/admin/services");
  return { ok: true, message: "تم الحفظ" };
}
