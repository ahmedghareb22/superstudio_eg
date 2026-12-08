"use client";

import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { BilingualField } from "@/components/admin/BilingualField";
import { SaveBar } from "@/components/admin/SaveBar";
import { useToast } from "@/components/admin/Toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { saveSiteContentAction } from "@/features/admin/actions/content";
import type { AdminSiteContentRow } from "@/features/admin/queries";

export function SiteContentManager({
  initialRows,
}: {
  initialRows: AdminSiteContentRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [rows, setRows] = useState<AdminSiteContentRow[]>(initialRows);
  const [baseline, setBaseline] = useState<string>(() => JSON.stringify(initialRows));

  const dirty = useMemo(() => JSON.stringify(rows) !== baseline, [rows, baseline]);

  const updateRow = (
    key: string,
    patch: Partial<Pick<AdminSiteContentRow, "valueAr" | "valueEn">>
  ) => {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const resetRowToDefault = (key: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.key === key ? { ...row, valueAr: row.defaultAr, valueEn: row.defaultEn } : row
      )
    );
  };

  const handleSave = () => {
    startTransition(async () => {
      const res = await saveSiteContentAction(
        rows.map((r) => ({ key: r.key, value_ar: r.valueAr, value_en: r.valueEn }))
      );
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }
      setBaseline(JSON.stringify(rows));
      showToast(res.message, "success");
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-h2 font-bold">نصوص الموقع</h1>
        <p className="text-small text-text-muted">
          تحكم في العناوين والنصوص الأساسية في الموقع باللغتين العربية والإنجليزية.
        </p>
      </div>

      <div className="space-y-4">
        {rows.map((row) => (
          <Card key={row.key}>
            <CardContent>
              <BilingualField
                label={row.labelAr}
                valueAr={row.valueAr}
                valueEn={row.valueEn}
                multiline={row.multiline}
                onChangeAr={(valueAr) => updateRow(row.key, { valueAr })}
                onChangeEn={(valueEn) => updateRow(row.key, { valueEn })}
                hint={`المفتاح: ${row.key}`}
                headerAction={
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => resetRowToDefault(row.key)}
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>استعادة الافتراضي</span>
                  </Button>
                }
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <SaveBar
        dirty={dirty}
        saving={isPending}
        onSave={handleSave}
        onReset={() => setRows(JSON.parse(baseline) as AdminSiteContentRow[])}
      />
    </div>
  );
}
