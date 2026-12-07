import { requireAdmin } from "@/features/auth/session";
import {
  getAdminLeadById,
  getAdminLeads,
  leadStatusSchema,
} from "@/features/leads/queries";

export const dynamic = "force-dynamic";

interface AdminLeadsPageProps {
  searchParams: Promise<{ status?: string; id?: string }>;
}

// TODO: Render leads table (newest first, status badge & filter) and lead details panel
// with Call (tel:), WhatsApp (wa.me), status selector, admin_notes editor, and delete button.
export default async function AdminLeadsPage({ searchParams }: AdminLeadsPageProps) {
  await requireAdmin();

  const { status: rawStatus, id: rawLeadId } = await searchParams;
  const parsedStatus = leadStatusSchema.safeParse(rawStatus);
  const statusFilter = parsedStatus.success ? parsedStatus.data : undefined;

  const leads = await getAdminLeads(statusFilter);
  const selectedLead = rawLeadId ? await getAdminLeadById(rawLeadId) : null;

  void leads;
  void selectedLead;

  return <main>{/* TODO: Admin leads dashboard UI */}</main>;
}
