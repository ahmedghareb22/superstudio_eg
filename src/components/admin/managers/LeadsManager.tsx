"use client";

import { MessageCircle, Phone, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { useToast } from "@/components/admin/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteLeadAction,
  updateLeadNotesAction,
  updateLeadStatusAction,
} from "@/features/leads/actions";
import type { LeadRecord } from "@/features/leads/queries";
import type { LeadStatus } from "@/types/database";

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  won: "تم الاتفاق",
  lost: "لم يكتمل",
};

const STATUS_BADGE_VARIANT: Record<
  LeadStatus,
  "accent" | "popular" | "success" | "error"
> = {
  new: "popular",
  contacted: "accent",
  won: "success",
  lost: "error",
};

const FILTER_OPTIONS: Array<{ value: LeadStatus | "all"; label: string }> = [
  { value: "all", label: "الكل" },
  { value: "new", label: "جديد" },
  { value: "contacted", label: "تم التواصل" },
  { value: "won", label: "تم الاتفاق" },
  { value: "lost", label: "لم يكتمل" },
];

function formatDateAr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

function buildWhatsAppHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent("أهلاً بك من Super Studio EG")}`;
}

export function LeadsManager({
  leads,
  activeStatus,
  selectedLead,
}: {
  leads: LeadRecord[];
  activeStatus?: LeadStatus;
  selectedLead: LeadRecord | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [notesDraft, setNotesDraft] = useState(selectedLead?.admin_notes ?? "");
  const [notesLeadId, setNotesLeadId] = useState(selectedLead?.id ?? null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  if (selectedLead && notesLeadId !== selectedLead.id) {
    setNotesLeadId(selectedLead.id);
    setNotesDraft(selectedLead.admin_notes ?? "");
  }

  const columns: Array<DataTableColumn<LeadRecord>> = [
    {
      key: "name",
      header: "العميل",
      render: (row) => (
        <div className="space-y-0.5">
          <p className="font-semibold">{row.name}</p>
          {row.business_name ? (
            <p className="text-text-muted text-xs">{row.business_name}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: "phone",
      header: "الهاتف",
      render: (row) => (
        <span dir="ltr" className="font-mono text-xs tabular-nums">
          {row.phone}
        </span>
      ),
    },
    {
      key: "package",
      header: "الباقة",
      render: (row) => <Badge>{row.package_slug}</Badge>,
    },
    {
      key: "status",
      header: "الحالة",
      render: (row) => (
        <Badge variant={STATUS_BADGE_VARIANT[row.status]}>
          {STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: "created_at",
      header: "التاريخ",
      render: (row) => (
        <span dir="ltr" className="text-text-muted text-xs tabular-nums">
          {formatDateAr(row.created_at)}
        </span>
      ),
    },
  ];

  const handleStatusChange = (status: LeadStatus) => {
    if (!selectedLead) return;
    startTransition(async () => {
      const res = await updateLeadStatusAction(selectedLead.id, status);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) router.refresh();
    });
  };

  const handleSaveNotes = () => {
    if (!selectedLead) return;
    startTransition(async () => {
      const res = await updateLeadNotesAction(selectedLead.id, notesDraft);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) router.refresh();
    });
  };

  const handleDelete = () => {
    if (!selectedLead) return;
    startTransition(async () => {
      const res = await deleteLeadAction(selectedLead.id);
      setConfirmDeleteOpen(false);
      showToast(res.message, res.ok ? "success" : "error");
      if (res.ok) {
        const nextUrl = activeStatus
          ? `/admin/leads?status=${activeStatus}`
          : "/admin/leads";
        router.push(nextUrl);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold">طلبات المشاريع</h1>
          <p className="text-small text-text-muted">
            مراجعة الطلبات الواردة وتحديث حالتها وإضافة الملاحظات الداخلية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const selected =
              opt.value === "all" ? !activeStatus : activeStatus === opt.value;
            const href =
              opt.value === "all" ? "/admin/leads" : `/admin/leads?status=${opt.value}`;
            return (
              <Link
                key={opt.value}
                href={href}
                className={`text-small inline-flex min-h-11 items-center rounded-(--radius-pill) border px-4 font-medium transition-colors ${
                  selected
                    ? "border-border-strong bg-text text-bg"
                    : "border-border bg-surface-1 text-text-muted hover:text-text"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <DataTable
          rows={leads}
          columns={columns}
          rowKey={(row) => row.id}
          emptyMessage="لا توجد طلبات مطابقة لهذا التصنيف."
          renderActions={(row) => {
            const href = activeStatus
              ? `/admin/leads?status=${activeStatus}&id=${row.id}`
              : `/admin/leads?id=${row.id}`;
            return (
              <Link
                href={href}
                className="text-small text-text hover:text-accent-magenta underline underline-offset-4"
              >
                التفاصيل
              </Link>
            );
          }}
        />

        <div className="xl:sticky xl:top-24 xl:self-start">
          {selectedLead ? (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{selectedLead.name}</CardTitle>
                    {selectedLead.business_name ? (
                      <p className="text-small text-text-muted">
                        {selectedLead.business_name}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant={STATUS_BADGE_VARIANT[selectedLead.status]}>
                    {STATUS_LABELS[selectedLead.status]}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="border-border bg-bg text-small space-y-2 rounded-(--radius-md) border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-muted">رقم الهاتف:</span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      {selectedLead.phone}
                    </span>
                  </div>
                  {selectedLead.email ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-text-muted">البريد:</span>
                      <span dir="ltr">{selectedLead.email}</span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-muted">طريقة التواصل:</span>
                    <span>{selectedLead.contact_method}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-muted">الباقة:</span>
                    <span>{selectedLead.package_slug}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-muted">اللغة:</span>
                    <span>{selectedLead.locale === "en" ? "EN" : "AR"}</span>
                  </div>
                </div>

                {selectedLead.message ? (
                  <div className="space-y-1.5">
                    <span className="text-small text-text-muted">رسالة العميل:</span>
                    <p className="border-border bg-bg text-small rounded-(--radius-md) border p-3.5 whitespace-pre-wrap">
                      {selectedLead.message}
                    </p>
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={buildTelHref(selectedLead.phone)}
                    className="btn-liquid border-border-strong text-text hover:bg-surface-2 text-small inline-flex min-h-11 items-center justify-center gap-2 rounded-(--radius-pill) border px-4 font-medium"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    <span>اتصال</span>
                  </a>
                  <a
                    href={buildWhatsAppHref(selectedLead.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-liquid bg-text text-bg text-small inline-flex min-h-11 items-center justify-center gap-2 rounded-(--radius-pill) px-4 font-medium"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>واتساب</span>
                  </a>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-status">تحديث الحالة</Label>
                  <Select
                    id="lead-status"
                    value={selectedLead.status}
                    disabled={isPending}
                    onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                  >
                    <option value="new">جديد</option>
                    <option value="contacted">تم التواصل</option>
                    <option value="won">تم الاتفاق</option>
                    <option value="lost">لم يكتمل</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-notes">ملاحظات الإدارة</Label>
                  <Textarea
                    id="lead-notes"
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="اكتب ملاحظات المتابعة هنا..."
                    className="min-h-24"
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPending}
                    onClick={handleSaveNotes}
                  >
                    حفظ الملاحظات
                  </Button>
                </div>

                <div className="border-border border-t pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="text-error hover:text-error"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    <span>حذف الطلب نهائياً</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-small text-text-muted">
                  اختر أي طلب من الجدول لعرض التفاصيل والتواصل وتحديث الحالة.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="حذف الطلب"
        description={`هل أنت متأكد من حذف طلب "${selectedLead?.name ?? ""}" نهائياً؟`}
        pending={isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
