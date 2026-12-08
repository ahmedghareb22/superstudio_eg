import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  rows: readonly T[];
  columns: readonly DataTableColumn<T>[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  renderActions?: (row: T) => ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  emptyMessage = "لا توجد بيانات حالياً.",
  renderActions,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="border-border bg-surface-1 rounded-(--radius-lg) border p-10 text-center">
        <p className="text-body text-text-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="border-border bg-surface-1 overflow-x-auto rounded-(--radius-lg) border">
      <table className="w-full border-collapse text-start">
        <thead>
          <tr className="border-border border-b">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "text-small text-text-muted px-4 py-3.5 text-start font-medium whitespace-nowrap",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
            {renderActions ? (
              <th
                scope="col"
                className="text-small text-text-muted px-4 py-3.5 text-end font-medium whitespace-nowrap"
              >
                إجراءات
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-surface-2/50 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className={cn("text-small px-4 py-3.5", col.className)}>
                  {col.render(row)}
                </td>
              ))}
              {renderActions ? (
                <td className="px-4 py-3.5 text-end whitespace-nowrap">
                  {renderActions(row)}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
