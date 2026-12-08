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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SERVICE_ICON_OPTIONS } from "@/config/service-icons";
import {
  deleteServiceAction,
  reorderServicesAction,
  saveServiceAction,
} from "@/features/admin/actions/services";
import type { ServiceInput } from "@/features/admin/schemas";
import type { ServiceRecord } from "@/features/content/types";

function toDraft(service: ServiceRecord): ServiceInput {
  return {
    id: service.id,
    slug: service.slug,
    icon_key: service.icon_key,
    title_ar: service.title_ar,
    title_en: service.title_en,
    description_ar: service.description_ar,
    description_en: service.description_en,
    active: service.active,
    sort_order: service.sort_order,
  };
}

function emptyDraft(sortOrder: number): ServiceInput {
  return {
    slug: "",
    icon_key: "palette",
    title_ar: "",
    title_en: "",
    description_ar: "",
    description_en: "",
    active: true,
    sort_order: sortOrder,
  };
}

export function ServicesManager({
  initialServices,
}: {
  initialServices: ServiceRecord[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [draft, setDraft] = useState<ServiceInput>(() =>
    initialServices[0] ? toDraft(initialServices[0]) : emptyDraft(1)
  );
  const [baseline, setBaseline] = useState<string>(() =>
    JSON.stringify(initialServices[0] ? toDraft(initialServices[0]) : emptyDraft(1))
  );
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);

  const handleSave = () => {
    startTransition(async () => {
      const res = await saveServiceAction(draft);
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
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold">إدارة الخدمات</h1>
          <p className="text-small text-text-muted">
            تعديل الخدمات الظاهرة في الموقع واختيار الأيقونة والترتيب.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            const next = emptyDraft(initialServices.length + 1);
            setDraft(next);
            setBaseline(JSON.stringify(next));
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>خدمة جديدة</span>
        </Button>
      </div>

      <SortableList
        items={initialServices}
        getKey={(item) => item.id}
        disabled={isPending}
        onReorder={(ids) => {
          startTransition(async () => {
            const res = await reorderServicesAction(ids);
            showToast(res.message, res.ok ? "success" : "error");
            if (res.ok) router.refresh();
          });
        }}
        renderItem={(service) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body font-bold">{service.title_ar}</span>
                <Badge>{service.icon_key}</Badge>
                {!service.active ? <Badge variant="error">مخفية</Badge> : null}
              </div>
              <p className="text-small text-text-muted line-clamp-1">
                {service.description_ar}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={draft.id === service.id ? "primary" : "secondary"}
                onClick={() => {
                  const next = toDraft(service);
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
                onClick={() => setDeleteTarget(service)}
                aria-label={`حذف ${service.title_ar}`}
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
            {draft.id ? `تعديل: ${draft.title_ar}` : "إضافة خدمة جديدة"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="svc-slug">المعرّف (Slug)</Label>
              <Input
                id="svc-slug"
                dir="ltr"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="branding"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="svc-icon">الأيقونة</Label>
              <Select
                id="svc-icon"
                value={draft.icon_key}
                onChange={(e) => setDraft({ ...draft, icon_key: e.target.value })}
              >
                {SERVICE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.labelAr}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <BilingualField
            label="اسم الخدمة"
            valueAr={draft.title_ar}
            valueEn={draft.title_en}
            onChangeAr={(title_ar) => setDraft({ ...draft, title_ar })}
            onChangeEn={(title_en) => setDraft({ ...draft, title_en })}
          />

          <BilingualField
            label="وصف الخدمة"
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
        onSave={handleSave}
        onReset={() => setDraft(JSON.parse(baseline) as ServiceInput)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف الخدمة"
        description={`هل أنت متأكد من حذف خدمة "${deleteTarget?.title_ar ?? ""}"؟`}
        pending={isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          startTransition(async () => {
            const res = await deleteServiceAction(deleteTarget.id);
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
