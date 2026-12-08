"use client";

import {
  AlertTriangle,
  ArrowRight,
  Check,
  ExternalLink,
  GitBranch,
  ImageOff,
  RefreshCw,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { BilingualField } from "@/components/admin/BilingualField";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ListEditor } from "@/components/admin/ListEditor";
import { SaveBar } from "@/components/admin/SaveBar";
import { useToast } from "@/components/admin/Toast";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  chooseGitHubCandidateAction,
  removeProjectCoverAction,
  resyncProjectFromGitHubAction,
  saveProjectAction,
  uploadProjectCoverAction,
} from "@/features/admin/actions/projects";
import type { ProjectInput } from "@/features/admin/schemas";
import type { ProjectRecord } from "@/features/content/types";
import type { ProjectImageCandidate } from "@/features/portfolio/schema";

export interface ProjectEditorProps {
  initialProject: ProjectRecord | null;
  initialCandidates: ProjectImageCandidate[];
  githubConfigured: boolean;
}

function toDraft(project: ProjectRecord): ProjectInput {
  return {
    id: project.id,
    slug: project.slug,
    source: project.source,
    status: project.status,
    title_ar: project.title_ar,
    title_en: project.title_en,
    description_ar: project.description_ar,
    description_en: project.description_en,
    tags: [...project.tags],
    live_url: project.live_url ?? "",
    github_repo: project.github_repo ?? undefined,
    github_url: project.github_url ?? "",
    featured: project.featured,
    active: project.active,
    sort_order: project.sort_order,
  };
}

function emptyDraft(): ProjectInput {
  return {
    slug: "",
    source: "manual",
    status: "draft",
    title_ar: "",
    title_en: "",
    description_ar: "",
    description_en: "",
    tags: [],
    live_url: "",
    github_repo: undefined,
    github_url: "",
    featured: false,
    active: true,
    sort_order: 0,
  };
}

function slugifyClient(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function candidateSourceLabel(source: ProjectImageCandidate["source"]): string {
  switch (source) {
    case "opengraph":
      return "OpenGraph";
    case "readme":
      return "README";
    case "repo_file":
      return "ملف المستودع";
  }
}

export function ProjectEditor({
  initialProject,
  initialCandidates,
  githubConfigured,
}: ProjectEditorProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isCoverPending, startCoverTransition] = useTransition();

  const [draft, setDraft] = useState<ProjectInput>(() =>
    initialProject ? toDraft(initialProject) : emptyDraft()
  );
  const [baseline, setBaseline] = useState<string>(() =>
    JSON.stringify(initialProject ? toDraft(initialProject) : emptyDraft())
  );
  const [coverUrl, setCoverUrl] = useState<string | null>(
    initialProject?.cover_url ?? null
  );
  const [uploaderKey, setUploaderKey] = useState(0);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);
  const projectId = draft.id ?? initialProject?.id;
  const hasTitle =
    (draft.title_ar ?? "").trim().length > 0 || (draft.title_en ?? "").trim().length > 0;
  const hasCover = Boolean(coverUrl);
  const canPublish = hasTitle && hasCover;

  const handleSave = () => {
    if (draft.status === "published" && !canPublish) {
      showToast("لا يمكن نشر المشروع قبل إضافة العنوان وصورة الغلاف.", "error");
      return;
    }

    startTransition(async () => {
      const res = await saveProjectAction(draft);
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }

      const nextDraft = res.savedId ? { ...draft, id: res.savedId } : draft;
      setDraft(nextDraft);
      setBaseline(JSON.stringify(nextDraft));
      showToast(res.message, "success");

      if (!initialProject && res.savedId) {
        router.replace(`/admin/projects/${res.savedId}`);
      } else {
        router.refresh();
      }
    });
  };

  const handleResync = () => {
    if (!projectId) return;
    startTransition(async () => {
      const res = await resyncProjectFromGitHubAction(projectId);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) {
        router.refresh();
      }
    });
  };

  const handleUploadFile = (file: File | null) => {
    if (!file || !projectId) return;
    startCoverTransition(async () => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadProjectCoverAction(projectId, formData);
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }
      setCoverUrl(res.coverUrl ?? null);
      setUploaderKey((prev) => prev + 1);
      showToast(res.message, "success");
      router.refresh();
    });
  };

  const handleChooseCandidate = (candidate: ProjectImageCandidate) => {
    if (!projectId) return;
    startCoverTransition(async () => {
      const res = await chooseGitHubCandidateAction({
        projectId,
        candidateUrl: candidate.url,
        repoPath: candidate.repoPath,
      });
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }
      setCoverUrl(res.coverUrl ?? null);
      showToast(res.message, "success");
      router.refresh();
    });
  };

  const handleRemoveCover = () => {
    if (!projectId) return;
    startCoverTransition(async () => {
      const res = await removeProjectCoverAction(projectId);
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }
      setCoverUrl(null);
      setDraft((prev) => {
        const next: ProjectInput = { ...prev, status: "draft" };
        setBaseline(JSON.stringify(next));
        return next;
      });
      showToast(res.message, "success");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href="/admin/projects"
            className="text-small text-text-muted hover:text-text inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
            <span>العودة إلى المشاريع</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-h2 font-bold">
              {initialProject
                ? initialProject.title_ar ||
                  initialProject.title_en ||
                  initialProject.slug
                : "مشروع يدوي جديد"}
            </h1>
            <Badge variant={draft.status === "published" ? "success" : "accent"}>
              {draft.status === "published" ? "منشور" : "مسودة"}
            </Badge>
            <Badge>{draft.source === "github" ? "GitHub" : "يدوي"}</Badge>
          </div>

          {initialProject?.github_repo ? (
            <div className="text-text-muted flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1" dir="ltr">
                <GitBranch className="size-3.5" aria-hidden="true" />
                {initialProject.github_repo}
              </span>
              {initialProject.github_synced_at ? (
                <span>
                  آخر مزامنة:{" "}
                  {new Date(initialProject.github_synced_at).toLocaleString("ar-EG")}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {initialProject?.source === "github" && initialProject.github_repo ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isPending || !githubConfigured}
            onClick={handleResync}
          >
            <RefreshCw
              className={isPending ? "size-4 animate-spin" : "size-4"}
              aria-hidden="true"
            />
            <span>مزامنة الحقول الفارغة من GitHub</span>
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>بيانات المشروع الأساسية</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="proj-slug">المعرّف (Slug)</Label>
                {!initialProject && (draft.title_en ?? "").trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        slug: slugifyClient(draft.title_en ?? ""),
                      })
                    }
                    className="text-accent-blue text-xs hover:underline"
                  >
                    توليد تلقائي من العنوان الإنجليزي
                  </button>
                ) : null}
              </div>
              <Input
                id="proj-slug"
                dir="ltr"
                value={draft.slug}
                onChange={(e) =>
                  setDraft({ ...draft, slug: e.target.value.toLowerCase() })
                }
                placeholder="super-commerce-app"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="proj-status">حالة النشر</Label>
              <Select
                id="proj-status"
                value={draft.status}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    status: e.target.value === "published" ? "published" : "draft",
                  })
                }
              >
                <option value="draft">مسودة (غير منشور)</option>
                <option value="published">منشور في الموقع</option>
              </Select>
            </div>
          </div>

          {!canPublish ? (
            <div className="border-accent-orange/40 bg-accent-orange/10 text-small text-text flex items-center gap-2.5 rounded-(--radius-md) border px-4 py-3">
              <AlertTriangle
                className="text-accent-orange size-4 shrink-0"
                aria-hidden="true"
              />
              <span>لا يمكن نشر المشروع قبل إضافة العنوان وصورة الغلاف.</span>
            </div>
          ) : null}

          <BilingualField
            label="اسم المشروع"
            valueAr={draft.title_ar ?? ""}
            valueEn={draft.title_en ?? ""}
            onChangeAr={(title_ar) => setDraft({ ...draft, title_ar })}
            onChangeEn={(title_en) => setDraft({ ...draft, title_en })}
            placeholderAr="منصة تجارة إلكترونية متكاملة"
            placeholderEn="Full-Stack Commerce Platform"
          />

          <BilingualField
            label="وصف المشروع"
            multiline
            valueAr={draft.description_ar ?? ""}
            valueEn={draft.description_en ?? ""}
            onChangeAr={(description_ar) => setDraft({ ...draft, description_ar })}
            onChangeEn={(description_en) => setDraft({ ...draft, description_en })}
          />

          <ListEditor
            label="التقنيات والوسوم (Tags)"
            items={draft.tags}
            onChange={(tags) => setDraft({ ...draft, tags })}
            dir="ltr"
            placeholder="Next.js"
            addLabel="إضافة وسم"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="proj-live-url">رابط المعاينة المباشرة (Live URL)</Label>
              <Input
                id="proj-live-url"
                dir="ltr"
                value={draft.live_url ?? ""}
                onChange={(e) => setDraft({ ...draft, live_url: e.target.value })}
                placeholder="https://example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="proj-github-url">رابط المستودع (GitHub URL)</Label>
              <Input
                id="proj-github-url"
                dir="ltr"
                value={draft.github_url ?? ""}
                onChange={(e) => setDraft({ ...draft, github_url: e.target.value })}
                placeholder="https://github.com/username/repo"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(draft.featured)}
                onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                className="accent-accent-magenta size-4"
              />
              <span>مشروع مميز (Featured)</span>
            </label>

            <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(draft.active)}
                onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                className="accent-accent-blue size-4"
              />
              <span>نشط وظاهر عند النشر</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>صورة الغلاف ومعرض الاختيار</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {!projectId ? (
            <div className="border-border bg-surface-2/50 rounded-(--radius-md) border p-6 text-center">
              <p className="text-small text-text-muted">
                احفظ بيانات المشروع أولاً لتتمكن من رفع صورة الغلاف الخاصة به.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-small font-medium">الغلاف الحالي</span>
                    {coverUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isCoverPending}
                        onClick={handleRemoveCover}
                        className="text-error hover:text-error"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        <span>إزالة الغلاف</span>
                      </Button>
                    ) : null}
                  </div>

                  <div className="border-border bg-surface-2 relative aspect-video w-full overflow-hidden rounded-(--radius-md) border">
                    {coverUrl ? (
                      <Image
                        src={coverUrl}
                        alt={draft.title_ar || draft.title_en || draft.slug}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <div className="text-text-muted flex h-full w-full flex-col items-center justify-center gap-2">
                        <ImageOff className="size-6" aria-hidden="true" />
                        <span className="text-small">لا توجد صورة غلاف بعد</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between space-y-4">
                  <ImageUploader
                    key={uploaderKey}
                    label="رفع صورة غلاف مخصصة (PNG / JPG / WebP بحد أقصى 5MB)"
                    disabled={isCoverPending}
                    onSelectFile={handleUploadFile}
                  />
                  <p className="text-text-muted text-xs leading-relaxed">
                    يتم التحقق من نوع الصورة الحقيقي (Magic Bytes) وحفظها داخل مساحة
                    التخزين الخاصة بالمشروع، ولا يتم الربط المباشر بصور GitHub الخارجية.
                  </p>
                </div>
              </div>

              {draft.source === "github" && initialProject?.github_repo ? (
                <div className="border-border space-y-3 border-t pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-small font-bold">
                      صور مقترحة من GitHub ({initialCandidates.length})
                    </span>
                    {initialProject.github_url ? (
                      <a
                        href={initialProject.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ variant: "ghost", size: "sm" })}
                      >
                        <span>فتح المستودع</span>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>

                  {initialCandidates.length === 0 ? (
                    <p className="text-small text-text-muted">
                      لم يُعثر على صور مقترحة مناسبة في هذا المستودع. يمكنك رفع صورة الغلاف
                      يدوياً من الأعلى.
                    </p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {initialCandidates.map((candidate) => {
                        const query = candidate.repoPath
                          ? `repo=${encodeURIComponent(initialProject.github_repo ?? "")}&path=${encodeURIComponent(candidate.repoPath)}`
                          : `repo=${encodeURIComponent(initialProject.github_repo ?? "")}&url=${encodeURIComponent(candidate.url ?? "")}`;
                        const previewSrc = `/api/admin/github/candidate?${query}`;

                        return (
                          <div
                            key={candidate.id}
                            className="border-border bg-surface-2/60 flex flex-col overflow-hidden rounded-(--radius-md) border"
                          >
                            <div className="bg-bg relative aspect-video w-full overflow-hidden">
                              <Image
                                src={previewSrc}
                                alt={candidate.label}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-3 p-3">
                              <div className="space-y-1">
                                <Badge variant="accent">
                                  {candidateSourceLabel(candidate.source)}
                                </Badge>
                                <p
                                  className="text-text-muted truncate text-xs"
                                  dir="ltr"
                                  title={candidate.label}
                                >
                                  {candidate.label}
                                </p>
                              </div>

                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={isCoverPending}
                                onClick={() => handleChooseCandidate(candidate)}
                              >
                                <Check className="size-3.5" aria-hidden="true" />
                                <span>
                                  {isCoverPending ? "جاري الاعتماد..." : "اعتماد كغلاف"}
                                </span>
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      <SaveBar
        dirty={dirty}
        saving={isPending}
        onSave={handleSave}
        onReset={() => setDraft(JSON.parse(baseline) as ProjectInput)}
        saveLabel={initialProject ? "حفظ تعديلات المشروع" : "إنشاء المشروع"}
      />
    </div>
  );
}
