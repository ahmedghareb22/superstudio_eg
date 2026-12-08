"use client";

import { GitBranch, ImageOff, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { SortableList } from "@/components/admin/SortableList";
import { useToast } from "@/components/admin/Toast";
import { GitHubImportModal } from "@/components/admin/managers/GitHubImportModal";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  deleteProjectAction,
  reorderProjectsAction,
} from "@/features/admin/actions/projects";
import type { ProjectRecord } from "@/features/content/types";
import type { GitHubRepoPayload } from "@/features/portfolio/schema";

export interface ProjectsListManagerProps {
  initialProjects: ProjectRecord[];
  githubRepos: GitHubRepoPayload[];
  githubConfigured: boolean;
}

export function ProjectsListManager({
  initialProjects,
  githubRepos,
  githubConfigured,
}: ProjectsListManagerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const importBtnRef = useRef<HTMLButtonElement>(null);

  const importedRepoFullNames = useMemo(
    () =>
      initialProjects
        .map((project) => project.github_repo)
        .filter((repo): repo is string => Boolean(repo)),
    [initialProjects]
  );

  const publishedCount = useMemo(
    () => initialProjects.filter((project) => project.status === "published").length,
    [initialProjects]
  );
  const draftCount = initialProjects.length - publishedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold">إدارة المشاريع</h1>
          <p className="text-small text-text-muted">
            استيراد أعمال GitHub كمسودات أو إضافة مشاريع يدوياً، ورفع صورة الغلاف قبل
            النشر.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            ref={importBtnRef}
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setImportOpen(true)}
          >
            <GitBranch className="size-4" aria-hidden="true" />
            <span>استيراد من GitHub</span>
          </Button>
          <Link
            href="/admin/projects/new"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>مشروع يدوي جديد</span>
          </Link>
        </div>
      </div>

      {!githubConfigured ? (
        <div className="border-border bg-surface-1 text-small text-text-muted rounded-(--radius-md) border px-4 py-3">
          ربط GitHub اختياري في بيئة التطوير. لتفعيل الاستيراد من GitHub أضف{" "}
          <code className="text-text" dir="ltr">
            GITHUB_TOKEN
          </code>{" "}
          و{" "}
          <code className="text-text" dir="ltr">
            GITHUB_USERNAME
          </code>{" "}
          في ملف البيئة على الخادم.
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="border-border bg-surface-1 rounded-(--radius-md) border px-4 py-3">
          <p className="text-text-muted text-xs">إجمالي المشاريع</p>
          <p className="text-h4 font-bold">{initialProjects.length}</p>
        </div>
        <div className="border-border bg-surface-1 rounded-(--radius-md) border px-4 py-3">
          <p className="text-text-muted text-xs">المنشورة</p>
          <p className="text-h4 text-success font-bold">{publishedCount}</p>
        </div>
        <div className="border-border bg-surface-1 rounded-(--radius-md) border px-4 py-3">
          <p className="text-text-muted text-xs">المسودات</p>
          <p className="text-h4 font-bold">{draftCount}</p>
        </div>
      </div>

      <SortableList
        items={initialProjects}
        getKey={(item) => item.id}
        disabled={isPending}
        onReorder={(ids) => {
          startTransition(async () => {
            const res = await reorderProjectsAction(ids);
            showToast(res.message, res.ok ? "success" : "error");
            if (res.ok) router.refresh();
          });
        }}
        renderItem={(project) => {
          const displayTitle =
            project.title_ar.trim() || project.title_en.trim() || project.slug;
          const isPublished = project.status === "published";

          return (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="border-border bg-surface-2 relative h-14 w-24 shrink-0 overflow-hidden rounded-(--radius-sm) border">
                  {project.cover_url ? (
                    <Image
                      src={project.cover_url}
                      alt={displayTitle}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-text-muted flex h-full w-full items-center justify-center">
                      <ImageOff className="size-4" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-body truncate font-bold">{displayTitle}</span>
                    {isPublished ? (
                      <Badge variant="success">منشور</Badge>
                    ) : (
                      <Badge variant="accent">مسودة</Badge>
                    )}
                    <Badge>{project.source === "github" ? "GitHub" : "يدوي"}</Badge>
                    {project.featured ? <Badge variant="popular">مميز</Badge> : null}
                    {!project.active ? <Badge variant="error">مخفي</Badge> : null}
                    {!project.cover_url ? <Badge variant="error">بدون غلاف</Badge> : null}
                  </div>

                  <div className="text-text-muted flex flex-wrap items-center gap-3 text-xs">
                    <span dir="ltr">/{project.slug}</span>
                    {project.github_repo ? (
                      <span dir="ltr">{project.github_repo}</span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/projects/${project.id}`}
                  className={buttonVariants({ variant: "secondary", size: "sm" })}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  <span>تعديل</span>
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setDeleteTarget(project)}
                  aria-label={`حذف ${displayTitle}`}
                  className="text-error hover:text-error"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          );
        }}
      />

      <GitHubImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        triggerRef={importBtnRef}
        repos={githubRepos}
        importedRepoFullNames={importedRepoFullNames}
        githubConfigured={githubConfigured}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف المشروع"
        description={`هل أنت متأكد من حذف المشروع "${deleteTarget?.title_ar || deleteTarget?.title_en || deleteTarget?.slug || ""}"؟ سيتم حذف صورة الغلاف المرتبطة به أيضاً.`}
        pending={isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          startTransition(async () => {
            const res = await deleteProjectAction(deleteTarget.id);
            setDeleteTarget(null);
            showToast(res.message, res.ok ? "success" : "error");
            if (res.ok) router.refresh();
          });
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
