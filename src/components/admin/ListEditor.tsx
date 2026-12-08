"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ListEditorProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  dir?: "rtl" | "ltr";
  placeholder?: string;
  addLabel?: string;
}

export function ListEditor({
  label,
  items,
  onChange,
  dir = "rtl",
  placeholder = "أضف عنصراً...",
  addLabel = "إضافة بند",
}: ListEditorProps) {
  const updateItem = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const current = next[index] ?? "";
    const swapped = next[target] ?? "";
    next[index] = swapped;
    next[target] = current;
    onChange(next);
  };

  const addItem = () => {
    onChange([...items, ""]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-small text-text font-medium">{label}</span>
        <Button type="button" variant="secondary" size="sm" onClick={addItem}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{addLabel}</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-small text-text-muted">لا توجد بنود بعد.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                dir={dir}
                value={item}
                onChange={(e) => updateItem(index, e.target.value)}
                placeholder={placeholder}
                className="flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => moveItem(index, -1)}
                disabled={index === 0}
                aria-label="تحريك لأعلى"
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => moveItem(index, 1)}
                disabled={index === items.length - 1}
                aria-label="تحريك لأسفل"
              >
                <ArrowDown className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeItem(index)}
                aria-label="حذف البند"
                className="text-error hover:text-error"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
