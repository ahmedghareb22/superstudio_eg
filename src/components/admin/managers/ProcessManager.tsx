"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { BilingualField } from "@/components/admin/BilingualField";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { SaveBar } from "@/components/admin/SaveBar";
import { SortableList } from "@/components/admin/SortableList";
import { useToast } from "@/components/admin/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  deleteProcessStepAction,
  reorderProcessStepsAction,
  saveProcessStepAction,
} from "@/features/admin/actions/process";
import type { ProcessStepInput } from "@/features/admin/schemas";
import type { ProcessStepRecord } from "@/features/content/types";

function toDraft(step: ProcessStepRecord): ProcessStepInput {
  return {
    id: step.id,
    title_ar: step.title_ar,
    title_en: step.title_en,
    description_ar: step.description_ar,
    description_en: step.description_en,
    active: step.active,
    sort_order: step.sort_order,
  };
}

function emptyDraft(sortOrder: number): ProcessStepInput {
  return {
    title_ar: "",
    title_en: "",
    description_ar: "",
    description_en: "",
    active: true,
    sort_order: sortOrder,
  };
}

export function ProcessManager({ initialSteps }: { initialSteps: ProcessStepRecord[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [draft, setDraft] = useState<ProcessStepInput>(() =>
    initialSteps[0] ? toDraft(initialSteps[0]) : emptyDraft(1)
  );
  const [baseline, setBaseline] = useState<string>(() =>
    JSON.stringify(initialSteps[0] ? toDraft(initialSteps[0]) : emptyDraft(1))
  );
  const [deleteTarget, setDeleteTarget] = useState<ProcessStepRecord | null>(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold">خطوات العمل</h1>
          <p className="text-small text-text-muted">
            تعديل وترتيب مراحل تنفيذ المشروع للعملاء.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            const next = emptyDraft(initialSteps.length + 1);
            setDraft(next);
            setBaseline(JSON.stringify(next));
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>خطوة جديدة</span>
        </Button>
      </div>

      <SortableList
        items={initialSteps}
        getKey={(item) => item.id}
        disabled={isPending}
        onReorder={(ids) => {
          startTransition(async () => {
            const res = await reorderProcessStepsAction(ids);
            showToast(res.message, res.ok ? "success" : "error");
            if (res.ok) router.refresh();
          });
        }}
        renderItem={(step, idx) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="tech-label tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-body font-bold">{step.title_ar}</span>
                {!step.active ? <Badge variant="error">مخفية</Badge> : null}
              </div>
              <p className="text-small text-text-muted line-clamp-1">
                {step.description_ar}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={draft.id === step.id ? "primary" : "secondary"}
                onClick={() => {
                  const next = toDraft(step);
                  setDraft(next);
                  setBaseline(JSON.stringify(next));
                }}
              >
                تعديل
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setDeleteTarget(step)}
                aria-label={`حذف ${step.title_ar}`}
                className="text-error hover:text-error"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      />

      <Card>
        <CardHeader>
          <CardTitle>
            {draft.id ? `تعديل: ${draft.title_ar}` : "إضافة خطوة جديدة"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <BilingualField
            label="عنوان الخطوة"
            valueAr={draft.title_ar}
            valueEn={draft.title_en}
            onChangeAr={(title_ar) => setDraft({ ...draft, title_ar })}
            onChangeEn={(title_en) => setDraft({ ...draft, title_en })}
          />
          <BilingualField
            label="وصف الخطوة"
            multiline
            valueAr={draft.description_ar ?? ""}
            valueEn={draft.description_en ?? ""}
            onChangeAr={(description_ar) => setDraft({ ...draft, description_ar })}
            onChangeEn={(description_en) => setDraft({ ...draft, description_en })}
          />
          <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(draft.active)}
              onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
              className="accent-accent-magenta size-4"
            />
            <span>ظاهرة في الموقع</span>
          </label>
        </CardContent>
      </Card>

      <SaveBar
        dirty={dirty}
        saving={isPending}
        onSave={() => {
          startTransition(async () => {
            const res = await saveProcessStepAction(draft);
            if (!res.ok) {
              showToast(res.message, "error");
              return;
            }
            const nextDraft = res.savedId ? { ...draft, id: res.savedId } : draft;
            setDraft(nextDraft);
            setBaseline(JSON.stringify(nextDraft));
            showToast(res.message, "success");
            router.refresh();
          });
        }}
        onReset={() => setDraft(JSON.parse(baseline) as ProcessStepInput)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف خطوة العمل"
        description={`هل تريد حذف "${deleteTarget?.title_ar ?? ""}"؟`}
        pending={isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          startTransition(async () => {
            const res = await deleteProcessStepAction(deleteTarget.id);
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
