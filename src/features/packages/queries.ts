import "server-only";
import type { PackageRecord } from "@/features/packages/types";

// TODO: Implement server-side Supabase query for active packages with fallback config support.
export async function getActivePackages(): Promise<PackageRecord[]> {
  return [];
}
