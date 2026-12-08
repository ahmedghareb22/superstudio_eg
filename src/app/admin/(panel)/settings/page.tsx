import { SiteSettingsManager } from "@/components/admin/managers/SiteSettingsManager";
import { getAdminSiteSettings } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getAdminSiteSettings();
  return <SiteSettingsManager initialSettings={settings} />;
}
