import type { Database } from "@/types/database";

// Service package domain types derived from Supabase schema.
export type PackageRecord = Database["public"]["Tables"]["packages"]["Row"];
