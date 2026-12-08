"use client";

import { Upload, X } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function validateImageFile(
  file: File
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, error: "مسموح فقط بصور PNG أو JPEG أو WebP." };
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "حجم الصورة يجب ألا يتجاوز 5 ميجابايت." };
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isPng =
    header.length >= 4 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47;
  const isJpeg =
    header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isWebp =
    header.length >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;

  if (!isPng && !isJpeg && !isWebp) {
    return { ok: false, error: "محتوى الملف لا يطابق صورة صالحة (Magic Bytes)." };
  }

  return { ok: true };
}

export interface ImageUploaderProps {
  label?: string;
  onSelectFile: (file: File | null) => void;
  disabled?: boolean;
}

export function ImageUploader({
  label = "رفع صورة (PNG / JPG / WebP بحد أقصى 5MB)",
  onSelectFile,
  disabled = false,
}: ImageUploaderProps) {
  const inputId = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setFileName(null);
      setError(null);
      onSelectFile(null);
      return;
    }

    const result = await validateImageFile(file);
    if (!result.ok) {
      setError(result.error);
      setFileName(null);
      onSelectFile(null);
      event.target.value = "";
      return;
    }

    setError(null);
    setFileName(file.name);
    onSelectFile(file);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="text-small text-text block font-medium">
        {label}
      </label>
      <div className="border-border bg-surface-1 flex flex-wrap items-center justify-between gap-3 rounded-(--radius-md) border px-4 py-3">
        <div className="flex items-center gap-3">
          <Upload className="text-text-muted size-4 shrink-0" aria-hidden="true" />
          <span className="text-small text-text-muted">
            {fileName ?? "لم يتم اختيار ملف بعد"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {fileName ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setFileName(null);
                setError(null);
                onSelectFile(null);
              }}
              aria-label="إزالة الملف"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
          <label
            htmlFor={inputId}
            className="btn-liquid border-border-strong text-text hover:bg-surface-2 text-small inline-flex min-h-11 cursor-pointer items-center justify-center rounded-(--radius-pill) border px-4 font-medium"
          >
            اختيار ملف
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={disabled}
            onChange={(e) => void handleChange(e)}
            className="sr-only"
          />
        </div>
      </div>

      {error ? <p className="text-small text-error">{error}</p> : null}
    </div>
  );
}
