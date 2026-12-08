"use client";

import { useId, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface BilingualFieldProps {
  label: string;
  valueAr: string;
  valueEn: string;
  onChangeAr: (value: string) => void;
  onChangeEn: (value: string) => void;
  multiline?: boolean;
  placeholderAr?: string;
  placeholderEn?: string;
  hint?: string;
  headerAction?: ReactNode;
}

export function BilingualField({
  label,
  valueAr,
  valueEn,
  onChangeAr,
  onChangeEn,
  multiline = false,
  placeholderAr,
  placeholderEn,
  hint,
  headerAction,
}: BilingualFieldProps) {
  const baseId = useId();
  const arId = `${baseId}-ar`;
  const enId = `${baseId}-en`;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-small text-text font-medium">{label}</span>
        {headerAction}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={arId} className="text-text-muted text-xs">
            العربية (AR)
          </Label>
          {multiline ? (
            <Textarea
              id={arId}
              dir="rtl"
              value={valueAr}
              onChange={(e) => onChangeAr(e.target.value)}
              placeholder={placeholderAr}
              className="min-h-24"
            />
          ) : (
            <Input
              id={arId}
              dir="rtl"
              value={valueAr}
              onChange={(e) => onChangeAr(e.target.value)}
              placeholder={placeholderAr}
            />
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={enId} className="text-text-muted text-xs">
            الإنجليزية (EN)
          </Label>
          {multiline ? (
            <Textarea
              id={enId}
              dir="ltr"
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
              placeholder={placeholderEn}
              className="min-h-24"
            />
          ) : (
            <Input
              id={enId}
              dir="ltr"
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
              placeholder={placeholderEn}
            />
          )}
        </div>
      </div>

      {hint ? <p className="text-text-muted text-xs">{hint}</p> : null}
    </div>
  );
}
