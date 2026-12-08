"use client";

import {
  FileText,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Package,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminEmail: string | null;
  children: ReactNode;
}

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "الطلبات", icon: Inbox, exact: false },
  { href: "/admin/projects", label: "المشاريع", icon: FolderKanban, exact: false },
  { href: "/admin/packages", label: "الباقات", icon: Package, exact: false },
  { href: "/admin/services", label: "الخدمات", icon: Sparkles, exact: false },
  { href: "/admin/process", label: "خطوات العمل", icon: ListChecks, exact: false },
  { href: "/admin/faq", label: "الأسئلة الشائعة", icon: HelpCircle, exact: false },
  { href: "/admin/content", label: "نصوص الموقع", icon: FileText, exact: false },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings, exact: false },
] as const;

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useFocusTrap(drawerOpen, drawerRef, menuTriggerRef, () => setDrawerOpen(false));

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="قائمة لوحة التحكم" className="flex flex-1 flex-col gap-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "text-small flex min-h-11 items-center gap-3 rounded-(--radius-md) px-3.5 py-2.5 font-medium transition-colors",
              active
                ? "bg-surface-2 text-text border-border-strong border"
                : "text-text-muted hover:bg-surface-2/60 hover:text-text border border-transparent"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="bg-bg text-text flex min-h-dvh">
      <aside className="border-border bg-surface-1 hidden w-68 shrink-0 flex-col border-e p-5 lg:flex">
        <div className="border-border mb-6 flex items-center justify-between border-b pb-4">
          <Link href="/admin" className="text-h4 text-text font-bold">
            Super Studio EG
          </Link>
          <span className="tech-label text-text-faint">الإدارة</span>
        </div>

        {renderNavLinks()}

        <div className="border-border mt-6 space-y-3 border-t pt-4">
          {adminEmail ? (
            <p className="text-small text-text-muted truncate" dir="ltr">
              {adminEmail}
            </p>
          ) : null}
          <form action={signOutAction}>
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              className="w-full justify-between"
            >
              <span>تسجيل الخروج</span>
              <LogOut className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border bg-bg/90 sticky top-0 z-(--z-sticky) flex h-16 items-center justify-between border-b px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              ref={menuTriggerRef}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح قائمة التنقل"
              aria-expanded={drawerOpen}
              className="lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <span className="text-small text-text-muted font-medium">
              لوحة إدارة المحتوى
            </span>
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-small text-text-muted hover:text-text transition-colors"
          >
            معاينة الموقع العام
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-(--z-drawer) flex lg:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setDrawerOpen(false)}
            className="bg-bg/80 fixed inset-0 backdrop-blur-xs"
          />
          <aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="قائمة الإدارة"
            className="border-border bg-surface-1 relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-e p-5"
          >
            <div className="border-border mb-6 flex items-center justify-between border-b pb-4">
              <span className="text-h4 font-bold">Super Studio EG</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق القائمة"
                className="text-text-muted hover:text-text inline-flex size-10 items-center justify-center rounded-full"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {renderNavLinks(() => setDrawerOpen(false))}
            <div className="border-border mt-6 border-t pt-4">
              <form action={signOutAction}>
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  className="w-full justify-between"
                >
                  <span>تسجيل الخروج</span>
                  <LogOut className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </form>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
