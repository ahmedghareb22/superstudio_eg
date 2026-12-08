"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export interface SortableListProps<T> {
  items: readonly T[];
  getKey: (item: T) => string;
  onReorder: (orderedIds: string[]) => void;
  disabled?: boolean;
  renderItem: (item: T, index: number) => ReactNode;
}

export function SortableList<T>({
  items,
  getKey,
  onReorder,
  disabled = false,
  renderItem,
}: SortableListProps<T>) {
  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const ids = items.map(getKey);
    const current = ids[index];
    const swapped = ids[target];
    if (!current || !swapped) return;
    ids[index] = swapped;
    ids[target] = current;
    onReorder(ids);
  };

  if (items.length === 0) {
    return (
      <div className="border-border bg-surface-1 rounded-(--radius-lg) border p-8 text-center">
        <p className="text-body text-text-muted">لا توجد عناصر بعد.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={getKey(item)}
          className="border-border bg-surface-1 flex flex-wrap items-center justify-between gap-4 rounded-(--radius-lg) border p-4 sm:p-5"
        >
          <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || index === 0}
              onClick={() => move(index, -1)}
              aria-label="نقل لأعلى"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || index === items.length - 1}
              onClick={() => move(index, 1)}
              aria-label="نقل لأسفل"
            >
              <ArrowDown className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
