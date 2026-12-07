import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

// TODO: Implement admin dashboard overview.
export default async function AdminDashboardPage() {
  await requireAdmin();
  return <main>{/* TODO: Admin dashboard */}</main>;
}
