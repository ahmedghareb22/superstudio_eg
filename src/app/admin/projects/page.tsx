import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

// TODO: Implement admin projects manager and GitHub visibility controls.
export default async function AdminProjectsPage() {
  await requireAdmin();
  return <main>{/* TODO: Admin projects */}</main>;
}
