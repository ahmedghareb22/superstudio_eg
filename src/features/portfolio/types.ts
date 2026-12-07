import type { Database } from "@/types/database";

// Portfolio project domain types derived from Supabase schema.
export type ProjectRecord = Database["public"]["Tables"]["projects"]["Row"];
