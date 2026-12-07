import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

// TODO: Implement admin leads manager with sanitized output and delete action.
export default async function AdminLeadsPage() {
  await requireAdmin();
  return <main>{/* TODO: Admin leads */}</main>;
}
