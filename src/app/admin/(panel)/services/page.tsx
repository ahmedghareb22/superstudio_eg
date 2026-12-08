import { ServicesManager } from "@/components/admin/managers/ServicesManager";
import { getAdminServices } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireAdmin();
  const services = await getAdminServices();
  return <ServicesManager initialServices={services} />;
}
