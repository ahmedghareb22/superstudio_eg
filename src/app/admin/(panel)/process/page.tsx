import { ProcessManager } from "@/components/admin/managers/ProcessManager";
import { getAdminProcessSteps } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminProcessPage() {
  await requireAdmin();
  const steps = await getAdminProcessSteps();
  return <ProcessManager initialSteps={steps} />;
}
