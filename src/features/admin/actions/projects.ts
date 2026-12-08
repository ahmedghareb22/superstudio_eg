"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionResult } from "@/features/admin/actions/packages";
import {
  entityIdSchema,
  githubImportReposSchema,
  projectInputSchema,
  reorderIdsSchema,
  type ProjectInput,
} from "@/features/admin/schemas";
import { requireAdmin } from "@/features/auth/session";
import {
  buildRepoTags,
  fetchGitHubRepoByFullName,
  prettifyRepoName,
  sanitizeRepoHomepage,
  slugifyProjectText,
} from "@/features/portfolio/github";
import {
  detectRasterImageFormat,
  downloadAllowedGitHubImage,
  downloadPrivateGitHubRepoImage,
  PROJECT_IMAGE_MAX_BYTES,
} from "@/features/portfolio/image-security";
import { REPO_FULL_NAME_REGEX } from "@/features/portfolio/schema";
import {
  deleteProjectCoverFromStorage,
  uploadProjectCoverToStorage,
} from "@/features/portfolio/storage";
import { CONTENT_TAGS, invalidateContentTag } from "@/lib/cache/tags";
import { hasGitHubEnv } from "@/lib/env";
import { verifySameOrigin } from "@/lib/security/request";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface CoverActionResult extends AdminActionResult {
  coverUrl?: string | null;
  coverPath?: string | null;
}

const chooseCandidateSchema = z.object({
  projectId: z.uuid(),
  candidateUrl: z.string().trim().url().nullable(),
  repoPath: z.string().trim().max(300).nullable(),
});

export async function refreshGitHubReposAction(): Promise<AdminActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  invalidateContentTag(CONTENT_TAGS.githubRepos);
  revalidatePath("/admin/projects");
  return { ok: true, message: "تم تحديث قائمة المستودعات" };
}

export async function importGitHubReposAction(
  repoFullNames: string[]
): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  if (!hasGitHubEnv()) {
    return { ok: false, message: "إعدادات GitHub غير مكتملة في متغيرات البيئة." };
  }

  const parsed = githubImportReposSchema.safeParse(repoFullNames);
  if (!parsed.success) {
    return { ok: false, message: "اختر مستودعاً واحداً على الأقل للاستيراد." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existingRows } = await supabase
    .from("projects")
    .select("slug, github_repo");

  const existingRepos = new Set(
    (existingRows ?? [])
      .map((row) => row.github_repo?.toLowerCase())
      .filter((v): v is string => Boolean(v))
  );
  const existingSlugs = new Set((existingRows ?? []).map((row) => row.slug));

  let importedCount = 0;
  let lastSavedId: string | undefined;

  for (const fullName of parsed.data) {
    if (existingRepos.has(fullName.toLowerCase())) {
      continue;
    }

    const repo = await fetchGitHubRepoByFullName(fullName);
    const baseSlug = slugifyProjectText(repo.name) || `project-${repo.id}`;
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (existingSlugs.has(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    existingSlugs.add(uniqueSlug);

    const prettyTitle = prettifyRepoName(repo.name);
    const nowIso = new Date().toISOString();

    const { data, error } = await supabase
      .from("projects")
      .insert({
        slug: uniqueSlug,
        source: "github",
        status: "draft",
        published: false,
        title_ar: prettyTitle,
        title_en: prettyTitle,
        description_ar: "",
        description_en: (repo.description ?? "").trim(),
        tags: buildRepoTags(repo),
        live_url: sanitizeRepoHomepage(repo.homepage),
        github_repo: repo.full_name,
        github_url: repo.html_url,
        github_synced_at: nowIso,
        active: true,
        updated_by: session.userId,
      })
      .select("id")
      .single();

    if (!error && data) {
      importedCount += 1;
      lastSavedId = data.id;
      existingRepos.add(repo.full_name.toLowerCase());
    }
  }

  if (importedCount === 0) {
    return { ok: false, message: "المستودعات المختارة مستوردة بالفعل." };
  }

  invalidateContentTag(CONTENT_TAGS.projects);
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  return {
    ok: true,
    message: `تم استيراد ${importedCount} مشروع كمسودة`,
    savedId: lastSavedId,
  };
}

export async function saveProjectAction(input: ProjectInput): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "تحقق من بيانات المشروع.",
    };
  }

  const { id, ...fields } = parsed.data;
  const supabase = await createSupabaseServerClient();

  let currentCoverPath: string | null = null;
  let currentCoverUrl: string | null = null;
  if (id) {
    const { data: existing } = await supabase
      .from("projects")
      .select("cover_path, cover_url")
      .eq("id", id)
      .maybeSingle();
    currentCoverPath = existing?.cover_path ?? null;
    currentCoverUrl = existing?.cover_url ?? null;
  }

  const hasTitle = fields.title_ar.trim().length > 0 || fields.title_en.trim().length > 0;
  const hasCover = Boolean(currentCoverPath || currentCoverUrl);

  if (fields.status === "published" && (!hasTitle || !hasCover)) {
    return {
      ok: false,
      message: "لا يمكن نشر المشروع قبل إضافة العنوان وصورة الغلاف.",
    };
  }

  const payload = {
    ...fields,
    published: fields.status === "published",
    updated_by: session.userId,
  };

  const { data, error } = id
    ? await supabase.from("projects").update(payload).eq("id", id).select("id").single()
    : await supabase.from("projects").insert(payload).select("id").single();

  if (error || !data) {
    console.error("Failed to save project", { code: error?.code });
    return { ok: false, message: "تعذر حفظ المشروع. تأكد من عدم تكرار الـ Slug." };
  }

  invalidateContentTag(CONTENT_TAGS.projects);
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${data.id}`);
  revalidatePath("/admin");
  return { ok: true, message: "تم الحفظ", savedId: data.id };
}

export async function resyncProjectFromGitHubAction(
  projectId: string
): Promise<AdminActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  if (!hasGitHubEnv()) {
    return { ok: false, message: "إعدادات GitHub غير مكتملة." };
  }

  const parsedId = entityIdSchema.safeParse(projectId);
  if (!parsedId.success) {
    return { ok: false, message: "معرف المشروع غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("*")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (
    !existing ||
    !existing.github_repo ||
    !REPO_FULL_NAME_REGEX.test(existing.github_repo)
  ) {
    return { ok: false, message: "هذا المشروع غير مرتبط بمستودع GitHub." };
  }

  try {
    const repo = await fetchGitHubRepoByFullName(existing.github_repo);
    const prettyTitle = prettifyRepoName(repo.name);

    // Fill ONLY empty fields; never overwrite existing edited values.
    const updates = {
      title_en: existing.title_en.trim().length > 0 ? existing.title_en : prettyTitle,
      title_ar: existing.title_ar.trim().length > 0 ? existing.title_ar : prettyTitle,
      description_en:
        existing.description_en.trim().length > 0
          ? existing.description_en
          : (repo.description ?? "").trim(),
      tags: existing.tags.length > 0 ? existing.tags : buildRepoTags(repo),
      live_url: existing.live_url || sanitizeRepoHomepage(repo.homepage),
      github_url: existing.github_url || repo.html_url,
      github_synced_at: new Date().toISOString(),
      updated_by: session.userId,
    };

    const { error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", existing.id);

    if (error) {
      return { ok: false, message: "تعذر تحديث بيانات المزامنة." };
    }

    invalidateContentTag(CONTENT_TAGS.projects);
    revalidatePath(`/admin/projects/${existing.id}`);
    revalidatePath("/admin/projects");
    return { ok: true, message: "تمت مزامنة الحقول الفارغة بنجاح" };
  } catch {
    return { ok: false, message: "تعذر جلب البيانات من GitHub حالياً." };
  }
}

export async function chooseGitHubCandidateAction(input: {
  projectId: string;
  candidateUrl: string | null;
  repoPath: string | null;
}): Promise<CoverActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsed = chooseCandidateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "بيانات الصورة غير صالحة." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("id, github_repo, cover_path")
    .eq("id", parsed.data.projectId)
    .maybeSingle();

  if (!existing) {
    return { ok: false, message: "المشروع غير موجود." };
  }

  try {
    const downloaded =
      parsed.data.repoPath && existing.github_repo
        ? await downloadPrivateGitHubRepoImage(existing.github_repo, parsed.data.repoPath)
        : parsed.data.candidateUrl
          ? await downloadAllowedGitHubImage(parsed.data.candidateUrl)
          : null;

    if (!downloaded) {
      return { ok: false, message: "لا يوجد مصدر صالح لهذه الصورة." };
    }

    const stored = await uploadProjectCoverToStorage(downloaded);
    const { error } = await supabase
      .from("projects")
      .update({
        cover_path: stored.coverPath,
        cover_url: stored.coverUrl,
        updated_by: session.userId,
      })
      .eq("id", existing.id);

    if (error) {
      await deleteProjectCoverFromStorage(stored.coverPath);
      return { ok: false, message: "تعذر حفظ صورة الغلاف." };
    }

    if (existing.cover_path && existing.cover_path !== stored.coverPath) {
      await deleteProjectCoverFromStorage(existing.cover_path);
    }

    invalidateContentTag(CONTENT_TAGS.projects);
    revalidatePath(`/admin/projects/${existing.id}`);
    revalidatePath("/admin/projects");
    return {
      ok: true,
      message: "تم الحفظ",
      coverPath: stored.coverPath,
      coverUrl: stored.coverUrl,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "تعذر تحميل الصورة من GitHub.",
    };
  }
}

export async function uploadProjectCoverAction(
  projectId: string,
  formData: FormData
): Promise<CoverActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(projectId);
  if (!parsedId.success) {
    return { ok: false, message: "معرف المشروع غير صالح." };
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return { ok: false, message: "اختر ملف صورة أولاً." };
  }

  if (fileEntry.size === 0 || fileEntry.size > PROJECT_IMAGE_MAX_BYTES) {
    return { ok: false, message: "حجم الصورة يجب ألا يتجاوز 5 ميجابايت." };
  }

  const bytes = new Uint8Array(await fileEntry.arrayBuffer());
  const format = detectRasterImageFormat(bytes);
  if (!format) {
    return { ok: false, message: "نوع الملف غير مدعوم. مسموح فقط بـ PNG وJPEG وWebP." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("id, cover_path")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (!existing) {
    return { ok: false, message: "المشروع غير موجود." };
  }

  try {
    const stored = await uploadProjectCoverToStorage({ bytes, format });
    const { error } = await supabase
      .from("projects")
      .update({
        cover_path: stored.coverPath,
        cover_url: stored.coverUrl,
        updated_by: session.userId,
      })
      .eq("id", existing.id);

    if (error) {
      await deleteProjectCoverFromStorage(stored.coverPath);
      return { ok: false, message: "تعذر ربط الصورة بالمشروع." };
    }

    if (existing.cover_path && existing.cover_path !== stored.coverPath) {
      await deleteProjectCoverFromStorage(existing.cover_path);
    }

    invalidateContentTag(CONTENT_TAGS.projects);
    revalidatePath(`/admin/projects/${existing.id}`);
    revalidatePath("/admin/projects");
    return {
      ok: true,
      message: "تم الحفظ",
      coverPath: stored.coverPath,
      coverUrl: stored.coverUrl,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "تعذر رفع الصورة.",
    };
  }
}

export async function removeProjectCoverAction(
  projectId: string
): Promise<CoverActionResult> {
  const session = await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(projectId);
  if (!parsedId.success) {
    return { ok: false, message: "معرف المشروع غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("id, cover_path")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (!existing) {
    return { ok: false, message: "المشروع غير موجود." };
  }

  const { error } = await supabase
    .from("projects")
    .update({
      cover_path: null,
      cover_url: null,
      status: "draft",
      published: false,
      updated_by: session.userId,
    })
    .eq("id", existing.id);

  if (error) {
    return { ok: false, message: "تعذر إزالة الغلاف." };
  }

  if (existing.cover_path) {
    await deleteProjectCoverFromStorage(existing.cover_path);
  }

  invalidateContentTag(CONTENT_TAGS.projects);
  revalidatePath(`/admin/projects/${existing.id}`);
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  return { ok: true, message: "تمت إزالة الغلاف", coverPath: null, coverUrl: null };
}

export async function deleteProjectAction(projectId: string): Promise<AdminActionResult> {
  await requireAdmin();
  if (!(await verifySameOrigin())) {
    return { ok: false, message: "طلب غير مصرح به." };
  }

  const parsedId = entityIdSchema.safeParse(projectId);
  if (!parsedId.success) {
    return { ok: false, message: "معرف المشروع غير صالح." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("projects")
    .select("cover_path")
    .eq("id", parsedId.data)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", parsedId.data);
  if (error) {
    return { ok: false, message: "تعذر حذف المشروع." };
  }

  if (existing?.cover_path) {
    await deleteProjectCoverFromStorage(existing.cover_path);
  }

  invalidateContentTag(CONTENT_TAGS.projects);
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  return { ok: true, message: "تم الحفظ" };
}

export async function reorderProjectsAction(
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
    parsed.data.map((projectId, index) =>
      supabase
        .from("projects")
        .update({ sort_order: index + 1, updated_by: session.userId })
        .eq("id", projectId)
    )
  );

  if (results.some((res) => Boolean(res.error))) {
    return { ok: false, message: "تعذر حفظ الترتيب." };
  }

  invalidateContentTag(CONTENT_TAGS.projects);
  revalidatePath("/admin/projects");
  return { ok: true, message: "تم الحفظ" };
}
