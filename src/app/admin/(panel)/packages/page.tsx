import { PackagesManager } from "@/components/admin/managers/PackagesManager";
import { getAdminPackages } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  await requireAdmin();
  const packages = await getAdminPackages();
  return <PackagesManager initialPackages={packages} />;
}
