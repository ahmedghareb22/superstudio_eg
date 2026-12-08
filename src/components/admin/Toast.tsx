"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 3600);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed start-4 bottom-4 z-(--z-toast) flex max-w-sm flex-col gap-2"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              "text-small pointer-events-auto flex items-center gap-3 rounded-(--radius-md) border px-4 py-3 shadow-lg backdrop-blur-md",
              item.variant === "success"
                ? "border-success/40 bg-surface-2 text-text"
                : "border-error/40 bg-surface-2 text-error"
            )}
          >
            {item.variant === "success" ? (
              <CheckCircle2 className="text-success size-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="text-error size-4 shrink-0" aria-hidden="true" />
            )}
            <span className="flex-1 font-medium">{item.message}</span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-text-muted hover:text-text inline-flex size-7 items-center justify-center rounded-full"
              aria-label="إغلاق التنبيه"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
