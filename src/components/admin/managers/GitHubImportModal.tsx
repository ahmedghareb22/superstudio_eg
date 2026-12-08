"use client";

import { GitBranch, RefreshCw, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition, type RefObject } from "react";
import { useToast } from "@/components/admin/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  importGitHubReposAction,
  refreshGitHubReposAction,
} from "@/features/admin/actions/projects";
import type { GitHubRepoPayload } from "@/features/portfolio/schema";
import { useFocusTrap } from "@/hooks/use-focus-trap";

export interface GitHubImportModalProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  repos: GitHubRepoPayload[];
  importedRepoFullNames: string[];
  githubConfigured: boolean;
}

export function GitHubImportModal({
  open,
  onClose,
  triggerRef,
  repos,
  importedRepoFullNames,
  githubConfigured,
}: GitHubImportModalProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [includeForks, setIncludeForks] = useState(false);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(open, panelRef, triggerRef, onClose);

  const importedSet = useMemo(
    () => new Set(importedRepoFullNames.map((name) => name.toLowerCase())),
    [importedRepoFullNames]
  );

  const filteredRepos = useMemo(() => {
    const query = search.trim().toLowerCase();
    return repos.filter((repo) => {
      if (!includeForks && repo.fork) return false;
      if (!includeArchived && repo.archived) return false;
      if (!query) return true;
      return (
        repo.name.toLowerCase().includes(query) ||
        repo.full_name.toLowerCase().includes(query) ||
        (repo.description ?? "").toLowerCase().includes(query) ||
        (repo.language ?? "").toLowerCase().includes(query) ||
        repo.topics.some((topic) => topic.toLowerCase().includes(query))
      );
    });
  }, [repos, search, includeForks, includeArchived]);

  const toggleSelect = (fullName: string) => {
    setSelected((prev) =>
      prev.includes(fullName)
        ? prev.filter((item) => item !== fullName)
        : [...prev, fullName]
    );
  };

  const handleRefresh = () => {
    startTransition(async () => {
      const res = await refreshGitHubReposAction();
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) router.refresh();
    });
  };

  const handleImport = () => {
    if (selected.length === 0) return;
    startTransition(async () => {
      const res = await importGitHubReposAction(selected);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) {
        setSelected([]);
        onClose();
        router.refresh();
      }
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-(--z-drawer) flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="bg-bg/80 fixed inset-0 backdrop-blur-xs"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="github-import-title"
        className="border-border-strong bg-surface-1 relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col rounded-(--radius-lg) border shadow-2xl"
      >
        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
          <div className="flex items-center gap-2.5">
            <GitBranch className="text-accent-blue size-5" aria-hidden="true" />
            <div>
              <h2 id="github-import-title" className="text-h4 font-bold">
                استيراد مشاريع من GitHub
              </h2>
              <p className="text-text-muted text-xs">
                تُستورد المستودعات المختارة كمسودات (Draft) لتعديلها وإضافة صورة الغلاف قبل
                النشر.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isPending || !githubConfigured}
              onClick={handleRefresh}
            >
              <RefreshCw
                className={isPending ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              <span>تحديث القائمة</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="إغلاق نافذة الاستيراد"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="border-border space-y-3 border-b px-6 py-4">
          {!githubConfigured ? (
            <div className="border-error/40 bg-error/10 text-small text-error rounded-(--radius-md) border p-3.5">
              متغيرات GitHub غير مهيأة بعد. أضف <code dir="ltr">GITHUB_TOKEN</code> و{" "}
              <code dir="ltr">GITHUB_USERNAME</code> في بيئة الخادم ثم حدّث الصفحة.
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-56 flex-1">
              <Search
                className="text-text-muted pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث بالاسم أو الوصف أو التقنية..."
                className="ps-10"
              />
            </div>

            <label className="text-small flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeForks}
                onChange={(e) => setIncludeForks(e.target.checked)}
                className="accent-accent-blue size-4"
              />
              <span>تضمين الـ Forks</span>
            </label>

            <label className="text-small flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
                className="accent-accent-blue size-4"
              />
              <span>تضمين المؤرشفة</span>
            </label>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-6 py-4">
          {filteredRepos.length === 0 ? (
            <div className="border-border bg-surface-2/50 rounded-(--radius-md) border p-8 text-center">
              <p className="text-small text-text-muted">
                {githubConfigured
                  ? "لا توجد مستودعات مطابقة لخيارات البحث الحالية."
                  : "لا توجد مستودعات محملة."}
              </p>
            </div>
          ) : (
            filteredRepos.map((repo) => {
              const alreadyImported = importedSet.has(repo.full_name.toLowerCase());
              const isChecked = selected.includes(repo.full_name);

              return (
                <label
                  key={repo.id}
                  className={
                    alreadyImported
                      ? "border-border bg-surface-2/40 flex cursor-not-allowed items-start gap-3 rounded-(--radius-md) border p-3.5 opacity-65"
                      : isChecked
                        ? "border-accent-blue/60 bg-accent-blue/10 flex cursor-pointer items-start gap-3 rounded-(--radius-md) border p-3.5 transition-colors"
                        : "border-border bg-surface-2/50 hover:border-border-strong flex cursor-pointer items-start gap-3 rounded-(--radius-md) border p-3.5 transition-colors"
                  }
                >
                  <input
                    type="checkbox"
                    disabled={alreadyImported || isPending}
                    checked={alreadyImported || isChecked}
                    onChange={() => {
                      if (!alreadyImported) toggleSelect(repo.full_name);
                    }}
                    className="accent-accent-blue mt-1 size-4 shrink-0"
                  />

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-body font-bold" dir="ltr">
                        {repo.name}
                      </span>
                      <span className="text-text-muted text-xs" dir="ltr">
                        ({repo.full_name})
                      </span>
                      {alreadyImported ? (
                        <Badge variant="success">مستورد بالفعل</Badge>
                      ) : null}
                      {repo.private ? <Badge>خاص</Badge> : null}
                      {repo.fork ? <Badge>Fork</Badge> : null}
                      {repo.archived ? <Badge variant="error">مؤرشف</Badge> : null}
                      {repo.language ? (
                        <Badge variant="accent">{repo.language}</Badge>
                      ) : null}
                    </div>

                    {repo.description ? (
                      <p className="text-small text-text-muted line-clamp-2" dir="auto">
                        {repo.description}
                      </p>
                    ) : null}

                    {repo.topics.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5" dir="ltr">
                        {repo.topics.slice(0, 6).map((topic) => (
                          <span
                            key={topic}
                            className="border-border bg-bg text-text-muted rounded-(--radius-pill) border px-2 py-0.5 text-[11px]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </label>
              );
            })
          )}
        </div>

        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
          <span className="text-small text-text-muted">
            المحدد للاستيراد: <strong className="text-text">{selected.length}</strong>
          </span>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={onClose}
            >
              إلغاء
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isPending || selected.length === 0 || !githubConfigured}
              onClick={handleImport}
            >
              {isPending ? "جاري الاستيراد..." : `استيراد كمسودة (${selected.length})`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
