import { LeadsManager } from "@/components/admin/managers/LeadsManager";
import { requireAdmin } from "@/features/auth/session";
import {
  getAdminLeadById,
  getAdminLeads,
  leadStatusSchema,
} from "@/features/leads/queries";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; id?: string }>;
}) {
  await requireAdmin();

  const { status: rawStatus, id: rawLeadId } = await searchParams;
  const parsedStatus = leadStatusSchema.safeParse(rawStatus);
  const statusFilter = parsedStatus.success ? parsedStatus.data : undefined;

  const [leads, selectedLead] = await Promise.all([
    getAdminLeads(statusFilter),
    rawLeadId ? getAdminLeadById(rawLeadId) : Promise.resolve(null),
  ]);

  return (
    <LeadsManager leads={leads} activeStatus={statusFilter} selectedLead={selectedLead} />
  );
}
