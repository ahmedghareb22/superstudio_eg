"use server";

import { revalidatePath } from "next/cache";
import {
  entityIdSchema,
  packageInputSchema,
  reorderIdsSchema,
  type PackageInput,
} from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminActionResult {
  ok: boolean;
  message: string;
  savedId?: string;
}

export async function savePackageAction(input: PackageInput): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = packageInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "تحقق من البيانات المدخلة.",
    };
  }

  const { id, ...fields } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const payload = {
    ...fields,
    currency: "EGP",
    updated_by: session.userId,
  };

  const { data, error } = id
    ? await supabase.from("packages").update(payload).eq("id", id).select("id").single()
    : await supabase.from("packages").insert(payload).select("id").single();

  if (error || !data) {
    console.error("Failed to save package", { code: error?.code });
    if (error?.code === "23514") {
      return {
        ok: false,
        message:
          "تعذر حفظ النوع الجديد قبل تشغيل ملف التحديث 0006_websites_package_type.sql في Supabase.",
      };
    }
    return { ok: false, message: "تعذر حفظ الباقة. تأكد من عدم تكرار الـ Slug." };
  }

  invalidateContentTag(CONTENT_TAGS.packages);
  revalidatePath("/admin/packages");
  return { ok: true, message: "تم الحفظ", savedId: data.id };
}

export async function deletePackageAction(id: string): Promise<AdminActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, message: "معرف الباقة غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("packages").delete().eq("id", parsedId.data);

  if (error) {
    return { ok: false, message: "تعذر حذف الباقة." };
  }

  invalidateContentTag(CONTENT_TAGS.packages);
  revalidatePath("/admin/packages");
  return { ok: true, message: "تم الحفظ" };
}

export async function reorderPackagesAction(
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
    parsed.data.map((pkgId, index) =>
      supabase
        .from("packages")
        .update({ sort_order: index + 1, updated_by: session.userId })
        .eq("id", pkgId)
    )
  );

  if (results.some((res) => Boolean(res.error))) {
    return { ok: false, message: "تعذر حفظ الترتيب الجديد." };
  }

  invalidateContentTag(CONTENT_TAGS.packages);
  revalidatePath("/admin/packages");
  return { ok: true, message: "تم الحفظ" };
}
