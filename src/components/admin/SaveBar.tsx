"use client";

import { Button } from "@/components/ui/button";

export interface SaveBarProps {
  dirty: boolean;
  saving: boolean;
  onSave?: () => void;
  onReset?: () => void;
  saveLabel?: string;
}

export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  saveLabel = "حفظ التغييرات",
}: SaveBarProps) {
  return (
    <div className="border-border-strong bg-surface-1/95 sticky bottom-4 z-(--z-sticky) flex flex-wrap items-center justify-between gap-3 rounded-(--radius-lg) border px-5 py-3.5 backdrop-blur-md">
      <div className="text-small flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={
            dirty
              ? "bg-accent-orange size-2 rounded-full"
              : "bg-success size-2 rounded-full"
          }
        />
        <span className="text-text-muted">
          {dirty ? "يوجد تعديلات غير محفوظة" : "كل التغييرات محفوظة"}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        {onReset && dirty ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={saving}
            onClick={onReset}
          >
            تراجع
          </Button>
        ) : null}
        <Button
          type={onSave ? "button" : "submit"}
          size="sm"
          disabled={saving || !dirty}
          onClick={onSave}
        >
          {saving ? "جاري الحفظ..." : saveLabel}
        </Button>
      </div>
    </div>
  );
}
