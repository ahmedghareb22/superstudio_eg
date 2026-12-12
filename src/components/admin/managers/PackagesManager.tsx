"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { BilingualField } from "@/components/admin/BilingualField";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ListEditor } from "@/components/admin/ListEditor";
import { SaveBar } from "@/components/admin/SaveBar";
import { SortableList } from "@/components/admin/SortableList";
import { useToast } from "@/components/admin/Toast";
import { PackagePreviewCard } from "@/components/admin/managers/PackagePreviewCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  deletePackageAction,
  reorderPackagesAction,
  savePackageAction,
} from "@/features/admin/actions/packages";
import type { PackageInput } from "@/features/admin/schemas";
import type { PackageRecord } from "@/features/content/types";
import { formatPrice } from "@/lib/format";
import type { PackageType } from "@/types/database";

const PACKAGE_GROUPS: Array<{ type: PackageType; label: string }> = [
  { type: "one_time", label: "الباقات الأساسية (مرة واحدة)" },
  { type: "websites", label: "مواقع إلكترونية ومتاجر" },
  { type: "monthly", label: "الباقات الشهرية" },
  { type: "single", label: "الخدمات المنفردة" },
];

function recordToDraft(pkg: PackageRecord): PackageInput {
  return {
    id: pkg.id,
    slug: pkg.slug,
    type: pkg.type,
    name_ar: pkg.name_ar,
    name_en: pkg.name_en,
    tagline_ar: pkg.tagline_ar,
    tagline_en: pkg.tagline_en,
    price: pkg.price,
    original_price: pkg.original_price,
    is_starting_from: pkg.is_starting_from,
    is_popular: pkg.is_popular,
    features_ar: [...pkg.features_ar],
    features_en: [...pkg.features_en],
    bonus_ar: pkg.bonus_ar ?? "",
    bonus_en: pkg.bonus_en ?? "",
    note_ar: pkg.note_ar ?? "",
    note_en: pkg.note_en ?? "",
    cta_label_ar: pkg.cta_label_ar,
    cta_label_en: pkg.cta_label_en,
    active: pkg.active,
    sort_order: pkg.sort_order,
  };
}

function emptyDraft(nextSortOrder: number): PackageInput {
  return {
    slug: "",
    type: "one_time",
    name_ar: "",
    name_en: "",
    tagline_ar: "",
    tagline_en: "",
    price: 0,
    original_price: null,
    is_starting_from: false,
    is_popular: false,
    features_ar: [],
    features_en: [],
    bonus_ar: "",
    bonus_en: "",
    note_ar: "",
    note_en: "",
    cta_label_ar: "ابدأ مشروعك",
    cta_label_en: "Start your project",
    active: true,
    sort_order: nextSortOrder,
  };
}

export function PackagesManager({
  initialPackages,
}: {
  initialPackages: PackageRecord[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [draft, setDraft] = useState<PackageInput>(() =>
    initialPackages[0] ? recordToDraft(initialPackages[0]) : emptyDraft(1)
  );
  const [baseline, setBaseline] = useState<string>(() =>
    JSON.stringify(initialPackages[0] ? recordToDraft(initialPackages[0]) : emptyDraft(1))
  );
  const [deleteTarget, setDeleteTarget] = useState<PackageRecord | null>(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);

  const selectPackage = (pkg: PackageRecord) => {
    const next = recordToDraft(pkg);
    setDraft(next);
    setBaseline(JSON.stringify(next));
  };

  const startNewPackage = () => {
    const next = emptyDraft(initialPackages.length + 1);
    setDraft(next);
    setBaseline(JSON.stringify(next));
  };

  const handleSave = () => {
    startTransition(async () => {
      const res = await savePackageAction(draft);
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

  const handleReorderGroup = (groupType: PackageType, orderedGroupIds: string[]) => {
    const combined: string[] = [];
    for (const grp of PACKAGE_GROUPS) {
      if (grp.type === groupType) {
        combined.push(...orderedGroupIds);
      } else {
        combined.push(
          ...initialPackages.filter((p) => p.type === grp.type).map((p) => p.id)
        );
      }
    }

    startTransition(async () => {
      const res = await reorderPackagesAction(combined);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) router.refresh();
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deletePackageAction(deleteTarget.id);
      setDeleteTarget(null);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) {
        if (draft.id === deleteTarget.id) {
          startNewPackage();
        }
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold">إدارة الباقات</h1>
          <p className="text-small text-text-muted">
            عدّل الأسعار والمميزات أو رتب الباقات مع معاينة مباشرة لشكل الكارت.
          </p>
        </div>
        <Button type="button" onClick={startNewPackage} size="sm">
          <Plus className="size-4" aria-hidden="true" />
          <span>باقة جديدة</span>
        </Button>
      </div>

      <div className="space-y-6">
        {PACKAGE_GROUPS.map((group) => {
          const groupItems = initialPackages.filter((p) => p.type === group.type);
          return (
            <section key={group.type} className="space-y-3">
              <h2 className="tech-label">{group.label}</h2>
              <SortableList
                items={groupItems}
                getKey={(item) => item.id}
                disabled={isPending}
                onReorder={(ids) => handleReorderGroup(group.type, ids)}
                renderItem={(pkg) => (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-body font-bold">{pkg.name_ar}</span>
                        <span className="text-small text-text-muted" dir="ltr">
                          ({pkg.slug})
                        </span>
                        {pkg.is_popular ? (
                          <Badge variant="popular">الأكثر طلباً</Badge>
                        ) : null}
                        {!pkg.active ? <Badge variant="error">مخفي</Badge> : null}
                      </div>
                      <p className="text-small text-text-muted tabular-nums">
                        {formatPrice(pkg.price, "ar")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant={draft.id === pkg.id ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => selectPackage(pkg)}
                      >
                        تعديل
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(pkg)}
                        aria-label={`حذف ${pkg.name_ar}`}
                        className="text-error hover:text-error"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
              />
            </section>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>
              {draft.id ? `تعديل: ${draft.name_ar}` : "إضافة باقة جديدة"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pkg-slug">المعرّف (Slug)</Label>
                <Input
                  id="pkg-slug"
                  dir="ltr"
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                  placeholder="presence"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pkg-type">النوع</Label>
                <Select
                  id="pkg-type"
                  value={draft.type}
                  onChange={(e) =>
                    setDraft({ ...draft, type: e.target.value as PackageType })
                  }
                >
                  <option value="one_time">مرة واحدة</option>
                  <option value="websites">مواقع إلكترونية</option>
                  <option value="monthly">اشتراك شهري</option>
                  <option value="single">خدمة منفردة</option>
                </Select>
              </div>
            </div>

            <BilingualField
              label="اسم الباقة"
              valueAr={draft.name_ar}
              valueEn={draft.name_en}
              onChangeAr={(valueAr) => setDraft({ ...draft, name_ar: valueAr })}
              onChangeEn={(valueEn) => setDraft({ ...draft, name_en: valueEn })}
            />

            <BilingualField
              label="الوصف المختصر (Tagline)"
              valueAr={draft.tagline_ar ?? ""}
              valueEn={draft.tagline_en ?? ""}
              onChangeAr={(valueAr) => setDraft({ ...draft, tagline_ar: valueAr })}
              onChangeEn={(valueEn) => setDraft({ ...draft, tagline_en: valueEn })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pkg-price">السعر (EGP)</Label>
                <Input
                  id="pkg-price"
                  type="number"
                  min={0}
                  max={1000000}
                  dir="ltr"
                  value={String(draft.price)}
                  onChange={(e) =>
                    setDraft({ ...draft, price: Number(e.target.value) || 0 })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pkg-orig-price">السعر قبل الخصم (اختياري)</Label>
                <Input
                  id="pkg-orig-price"
                  type="number"
                  min={0}
                  max={1000000}
                  dir="ltr"
                  value={
                    draft.original_price === null ? "" : String(draft.original_price)
                  }
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      original_price:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(draft.is_starting_from)}
                  onChange={(e) =>
                    setDraft({ ...draft, is_starting_from: e.target.checked })
                  }
                  className="accent-accent-magenta size-4"
                />
                <span>تبدأ من (Starting from)</span>
              </label>

              <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(draft.is_popular)}
                  onChange={(e) => setDraft({ ...draft, is_popular: e.target.checked })}
                  className="accent-accent-magenta size-4"
                />
                <span>الأكثر طلباً</span>
              </label>

              <label className="text-small flex min-h-11 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(draft.active)}
                  onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                  className="accent-accent-magenta size-4"
                />
                <span>ظاهرة في الموقع</span>
              </label>
            </div>

            <ListEditor
              label="المميزات (بالعربية)"
              items={draft.features_ar}
              onChange={(features_ar) => setDraft({ ...draft, features_ar })}
              dir="rtl"
            />

            <ListEditor
              label="المميزات (بالإنجليزية)"
              items={draft.features_en}
              onChange={(features_en) => setDraft({ ...draft, features_en })}
              dir="ltr"
              placeholder="Add feature..."
            />

            <BilingualField
              label="الهدية المجانية (Bonus - اختياري)"
              valueAr={draft.bonus_ar ?? ""}
              valueEn={draft.bonus_en ?? ""}
              onChangeAr={(bonus_ar) => setDraft({ ...draft, bonus_ar })}
              onChangeEn={(bonus_en) => setDraft({ ...draft, bonus_en })}
            />

            <BilingualField
              label="ملاحظة إضافية (Note - اختياري)"
              valueAr={draft.note_ar ?? ""}
              valueEn={draft.note_en ?? ""}
              onChangeAr={(note_ar) => setDraft({ ...draft, note_ar })}
              onChangeEn={(note_en) => setDraft({ ...draft, note_en })}
            />

            <BilingualField
              label="نص زر الاختيار (CTA)"
              valueAr={draft.cta_label_ar}
              valueEn={draft.cta_label_en}
              onChangeAr={(cta_label_ar) => setDraft({ ...draft, cta_label_ar })}
              onChangeEn={(cta_label_en) => setDraft({ ...draft, cta_label_en })}
            />
          </CardContent>
        </Card>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <PackagePreviewCard pkg={draft} />
        </div>
      </div>

      <SaveBar
        dirty={dirty}
        saving={isPending}
        onSave={handleSave}
        onReset={() => setDraft(JSON.parse(baseline) as PackageInput)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف الباقة"
        description={`هل أنت متأكد من حذف باقة "${deleteTarget?.name_ar ?? ""}" نهائياً؟`}
        pending={isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
