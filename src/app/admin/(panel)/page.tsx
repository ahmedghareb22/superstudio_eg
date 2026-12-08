import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminDashboardData } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";
import type { LeadRecord } from "@/features/leads/queries";

export const dynamic = "force-dynamic";

const QUICK_LINKS = [
  { href: "/admin/packages", title: "إدارة الباقات", desc: "تعديل الأسعار والمميزات" },
  { href: "/admin/services", title: "إدارة الخدمات", desc: "الأيقونات والوصف والترتيب" },
  { href: "/admin/content", title: "نصوص الموقع", desc: "العناوين والرسائل الأساسية" },
  { href: "/admin/settings", title: "الإعدادات", desc: "بيانات التواصل والـ SEO" },
  { href: "/admin/leads", title: "كل الطلبات", desc: "متابعة العملاء الجدد" },
] as const;

const RECENT_COLUMNS: Array<DataTableColumn<LeadRecord>> = [
  {
    key: "name",
    header: "العميل",
    render: (row) => <span className="font-semibold">{row.name}</span>,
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
    render: (row) => <Badge variant="accent">{row.status}</Badge>,
  },
];

export default async function AdminDashboardPage() {
  await requireAdmin();
  const data = await getAdminDashboardData();

  const stats = [
    { label: "طلبات جديدة", value: data.newLeadsCount, href: "/admin/leads?status=new" },
    { label: "باقات مفعّلة", value: data.activePackagesCount, href: "/admin/packages" },
    { label: "خدمات مفعّلة", value: data.activeServicesCount, href: "/admin/services" },
    {
      label: "مشاريع منشورة",
      value: data.publishedProjectsCount,
      href: "/admin/projects",
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-h2 font-bold">لوحة التحكم</h1>
        <p className="text-small text-text-muted">
          نظرة سريعة على حالة الموقع، الطلبات الجديدة، والمحتوى المنشور.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <Link key={item.label} href={item.href} className="block">
            <Card className="h-full">
              <CardHeader>
                <p className="tech-label">{item.label}</p>
                <CardTitle className="text-h2 font-bold tabular-nums">
                  {item.value}
                </CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-h4 font-bold">أحدث 5 طلبات</h2>
          <Link
            href="/admin/leads"
            className="text-small text-text-muted hover:text-text underline underline-offset-4"
          >
            عرض الكل
          </Link>
        </div>

        <DataTable
          rows={data.recentLeads}
          columns={RECENT_COLUMNS}
          rowKey={(row) => row.id}
          emptyMessage="لا توجد طلبات مستلمة بعد."
          renderActions={(row) => (
            <Link
              href={`/admin/leads?id=${row.id}`}
              className="text-small text-text underline underline-offset-4"
            >
              فتح
            </Link>
          )}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-h4 font-bold">روابط سريعة</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="block">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>{link.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-small text-text-muted">{link.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
