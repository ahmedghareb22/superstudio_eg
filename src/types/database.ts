// TODO: Replace with generated types via `supabase gen types typescript` once connected.

export type PackageType = "one_time" | "monthly";
export type ContactMethod = "whatsapp" | "call" | "email";
export type LeadStatus = "new" | "contacted" | "won" | "lost";
export type AdminRole = "admin" | "super_admin";

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          slug: string;
          title_ar: string;
          title_en: string;
          description_ar: string;
          description_en: string;
          cover_url: string | null;
          tags: string[];
          github_repo: string | null;
          live_url: string | null;
          featured: boolean;
          published: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title_ar: string;
          title_en: string;
          description_ar?: string;
          description_en?: string;
          cover_url?: string | null;
          tags?: string[];
          github_repo?: string | null;
          live_url?: string | null;
          featured?: boolean;
          published?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
      packages: {
        Row: {
          id: string;
          slug: string;
          name_ar: string;
          name_en: string;
          price: number;
          original_price: number | null;
          features_ar: string[];
          features_en: string[];
          type: PackageType;
          is_starting_from: boolean;
          active: boolean;
          sort_order: number;
        };
        Insert: {
          id?: string;
          slug: string;
          name_ar: string;
          name_en: string;
          price: number;
          original_price?: number | null;
          features_ar?: string[];
          features_en?: string[];
          type: PackageType;
          is_starting_from?: boolean;
          active?: boolean;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["packages"]["Insert"]>;
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          name: string;
          phone: string;
          contact_method: ContactMethod;
          email: string | null;
          business_name: string | null;
          package_slug: string;
          message: string | null;
          status: LeadStatus;
          admin_notes: string | null;
          source: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          contact_method: ContactMethod;
          email?: string | null;
          business_name?: string | null;
          package_slug: string;
          message?: string | null;
          status?: LeadStatus;
          admin_notes?: string | null;
          source?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [];
      };
      admin_profiles: {
        Row: {
          user_id: string;
          role: AdminRole;
          created_at: string;
        };
        Insert: {
          user_id: string;
          role?: AdminRole;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_profiles"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
