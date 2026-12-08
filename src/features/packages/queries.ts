import "server-only";
import { getPackages } from "@/features/content/queries";
import type { PackageRecord } from "@/features/packages/types";

export async function getActivePackages(): Promise<PackageRecord[]> {
  return getPackages();
}
