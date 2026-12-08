"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionResult } from "@/features/admin/actions/packages";
import { siteContentBatchSchema } from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveSiteContentAction(
  entries: Array<{ key: string; value_ar: string; value_en: string }>
): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = siteContentBatchSchema.safeParse(entries);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "تحقق من النصوص المدخلة.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const rows = parsed.data.map((item, index) => ({
    key: item.key,
    value_ar: item.value_ar,
    value_en: item.value_en,
    active: true,
    sort_order: index + 1,
    updated_by: session.userId,
  }));

  const { error } = await supabase
    .from("site_content")
    .upsert(rows, { onConflict: "key" });

  if (error) {
    return { ok: false, message: "تعذر حفظ نصوص الموقع." };
  }

  invalidateContentTag(CONTENT_TAGS.content);
  revalidatePath("/admin/content");
  return { ok: true, message: "تم الحفظ" };
}
