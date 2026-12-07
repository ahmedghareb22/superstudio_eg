import type { PackageType } from "@/types/database";

// TODO: Populate fallback package definitions for static rendering when DB is unavailable.
export interface FallbackPackage {
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  originalPrice: number | null;
  type: PackageType;
  isStartingFrom: boolean;
}

export const fallbackPackages: readonly FallbackPackage[] = [];
