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
  deleteFaqAction,
  reorderFaqsAction,
  saveFaqAction,
} from "@/features/admin/actions/faqs";
import type { FaqInput } from "@/features/admin/schemas";
import type { FaqRecord } from "@/features/content/types";

function toDraft(faq: FaqRecord): FaqInput {
  return {
    id: faq.id,
    question_ar: faq.question_ar,
    question_en: faq.question_en,
    answer_ar: faq.answer_ar,
    answer_en: faq.answer_en,
    active: faq.active,
    sort_order: faq.sort_order,
  };
}

function emptyDraft(sortOrder: number): FaqInput {
  return {
    question_ar: "",
    question_en: "",
    answer_ar: "",
    answer_en: "",
    active: true,
    sort_order: sortOrder,
  };
}

export function FaqsManager({ initialFaqs }: { initialFaqs: FaqRecord[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [draft, setDraft] = useState<FaqInput>(() =>
    initialFaqs[0] ? toDraft(initialFaqs[0]) : emptyDraft(1)
  );
  const [baseline, setBaseline] = useState<string>(() =>
    JSON.stringify(initialFaqs[0] ? toDraft(initialFaqs[0]) : emptyDraft(1))
  );
  const [deleteTarget, setDeleteTarget] = useState<FaqRecord | null>(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold">الأسئلة الشائعة</h1>
          <p className="text-small text-text-muted">
            أضف أو عدّل الأسئلة والأجوبة المتكررة للعملاء.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            const next = emptyDraft(initialFaqs.length + 1);
            setDraft(next);
            setBaseline(JSON.stringify(next));
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>سؤال جديد</span>
        </Button>
      </div>

      <SortableList
        items={initialFaqs}
        getKey={(item) => item.id}
        disabled={isPending}
        onReorder={(ids) => {
          startTransition(async () => {
            const res = await reorderFaqsAction(ids);
            showToast(res.message, res.ok ? "success" : "error");
            if (res.ok) router.refresh();
          });
        }}
        renderItem={(faq) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body font-bold">{faq.question_ar}</span>
                {!faq.active ? <Badge variant="error">مخفي</Badge> : null}
              </div>
              <p className="text-small text-text-muted line-clamp-1">{faq.answer_ar}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={draft.id === faq.id ? "primary" : "secondary"}
                onClick={() => {
                  const next = toDraft(faq);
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
                onClick={() => setDeleteTarget(faq)}
                aria-label={`حذف ${faq.question_ar}`}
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
          <CardTitle>{draft.id ? "تعديل السؤال" : "إضافة سؤال جديد"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <BilingualField
            label="السؤال"
            valueAr={draft.question_ar}
            valueEn={draft.question_en}
            onChangeAr={(question_ar) => setDraft({ ...draft, question_ar })}
            onChangeEn={(question_en) => setDraft({ ...draft, question_en })}
          />
          <BilingualField
            label="الإجابة"
            multiline
            valueAr={draft.answer_ar}
            valueEn={draft.answer_en}
            onChangeAr={(answer_ar) => setDraft({ ...draft, answer_ar })}
            onChangeEn={(answer_en) => setDraft({ ...draft, answer_en })}
          />
          <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(draft.active)}
              onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
              className="accent-accent-magenta size-4"
            />
            <span>ظاهر في الموقع</span>
          </label>
        </CardContent>
      </Card>

      <SaveBar
        dirty={dirty}
        saving={isPending}
        onSave={() => {
          startTransition(async () => {
            const res = await saveFaqAction(draft);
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
        onReset={() => setDraft(JSON.parse(baseline) as FaqInput)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف السؤال"
        description={`هل تريد حذف "${deleteTarget?.question_ar ?? ""}"؟`}
        pending={isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          startTransition(async () => {
            const res = await deleteFaqAction(deleteTarget.id);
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
