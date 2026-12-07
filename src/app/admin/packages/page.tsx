import { requireAdmin } from "@/features/auth/session";

export const dynamic = "force-dynamic";

// TODO: Implement admin packages manager.
export default async function AdminPackagesPage() {
  await requireAdmin();
  return <main>{/* TODO: Admin packages */}</main>;
}
