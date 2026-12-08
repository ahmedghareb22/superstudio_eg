"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { useFocusTrap } from "@/hooks/use-focus-trap";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "تأكيد الحذف",
  cancelLabel = "إلغاء",
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useFocusTrap(open, panelRef, cancelBtnRef, onCancel);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-(--z-drawer) flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onCancel}
        className="bg-bg/80 fixed inset-0 backdrop-blur-xs"
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        className="border-border-strong bg-surface-1 relative z-10 w-full max-w-md space-y-5 rounded-(--radius-lg) border p-6 shadow-2xl"
      >
        <div className="space-y-2">
          <h2 id="confirm-dialog-title" className="text-h4 font-bold">
            {title}
          </h2>
          <p id="confirm-dialog-desc" className="text-small text-text-muted">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button
            ref={cancelBtnRef}
            type="button"
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={pending}
            onClick={onConfirm}
            className="bg-error text-error-foreground hover:bg-error/90"
          >
            {pending ? "جاري التنفيذ..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
