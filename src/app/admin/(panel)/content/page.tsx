import { SiteContentManager } from "@/components/admin/managers/SiteContentManager";
import { getAdminSiteContentRows } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdmin();
  const rows = await getAdminSiteContentRows();
  return <SiteContentManager initialRows={rows} />;
}
