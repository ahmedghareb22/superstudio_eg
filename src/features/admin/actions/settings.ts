"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionResult } from "@/features/admin/actions/packages";
import {
  siteSettingsInputSchema,
  type SiteSettingsInput,
} from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveSiteSettingsAction(
  input: SiteSettingsInput
): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = siteSettingsInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "تحقق من الإعدادات المدخلة.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("site_settings").upsert(
    {
      singleton: true,
      ...parsed.data,
      active: true,
      updated_by: session.userId,
    },
    { onConflict: "singleton" }
  );

  if (error) {
    return { ok: false, message: "تعذر حفظ الإعدادات." };
  }

  invalidateContentTag(CONTENT_TAGS.settings);
  revalidatePath("/admin/settings");
  return { ok: true, message: "تم الحفظ" };
}
