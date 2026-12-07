"use server";

import { requireAdmin } from "@/features/auth/session";

// TODO: Implement admin-only Server Actions for updating lead status and deleting leads.
export async function deleteLeadAction(_leadId: string): Promise<void> {
  await requireAdmin();
  void _leadId;
  throw new Error("TODO: Not implemented yet.");
}
