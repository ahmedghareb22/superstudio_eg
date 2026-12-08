import { FALLBACK_PACKAGES } from "@/config/fallbacks";
import type { PackageType } from "@/types/database";

export interface FallbackPackage {
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  originalPrice: number | null;
  type: PackageType;
  isStartingFrom: boolean;
}

export const fallbackPackages: readonly FallbackPackage[] = FALLBACK_PACKAGES.map(
  (pkg) => ({
    slug: pkg.slug,
    nameAr: pkg.name_ar,
    nameEn: pkg.name_en,
    price: pkg.price,
    originalPrice: pkg.original_price,
    type: pkg.type,
    isStartingFrom: pkg.is_starting_from,
  })
);
