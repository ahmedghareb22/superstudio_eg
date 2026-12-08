import { FaqsManager } from "@/components/admin/managers/FaqsManager";
import { getAdminFaqs } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminFaqPage() {
  await requireAdmin();
  const faqs = await getAdminFaqs();
  return <FaqsManager initialFaqs={faqs} />;
}
