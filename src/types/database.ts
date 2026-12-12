// TODO: Replace with generated types via `supabase gen types typescript` once connected.

export type PackageType = "one_time" | "monthly" | "single" | "websites";
export type ContactMethod = "whatsapp" | "call" | "email";
export type LeadStatus = "new" | "contacted" | "won" | "lost";
export type AdminRole = "admin" | "super_admin";
export type ProjectSource = "github" | "manual";
export type ProjectStatus = "draft" | "published";

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          slug: string;
          source: ProjectSource;
          status: ProjectStatus;
          title_ar: string;
          title_en: string;
          description_ar: string;
          description_en: string;
          cover_url: string | null;
          cover_path: string | null;
          tags: string[];
          github_repo: string | null;
          github_url: string | null;
          github_synced_at: string | null;
          live_url: string | null;
          featured: boolean;
          published: boolean;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          slug: string;
          source?: ProjectSource;
          status?: ProjectStatus;
          title_ar: string;
          title_en: string;
          description_ar?: string;
          description_en?: string;
          cover_url?: string | null;
          cover_path?: string | null;
          tags?: string[];
          github_repo?: string | null;
          github_url?: string | null;
          github_synced_at?: string | null;
          live_url?: string | null;
          featured?: boolean;
          published?: boolean;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: [];
      };
      packages: {
        Row: {
          id: string;
          slug: string;
          type: PackageType;
          name_ar: string;
          name_en: string;
          tagline_ar: string;
          tagline_en: string;
          price: number;
          original_price: number | null;
          is_starting_from: boolean;
          currency: string;
          features_ar: string[];
          features_en: string[];
          bonus_ar: string | null;
          bonus_en: string | null;
          note_ar: string | null;
          note_en: string | null;
          is_popular: boolean;
          cta_label_ar: string;
          cta_label_en: string;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          slug: string;
          type: PackageType;
          name_ar: string;
          name_en: string;
          tagline_ar?: string;
          tagline_en?: string;
          price: number;
          original_price?: number | null;
          is_starting_from?: boolean;
          currency?: string;
          features_ar?: string[];
          features_en?: string[];
          bonus_ar?: string | null;
          bonus_en?: string | null;
          note_ar?: string | null;
          note_en?: string | null;
          is_popular?: boolean;
          cta_label_ar?: string;
          cta_label_en?: string;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["packages"]["Insert"]>;
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          slug: string;
          icon_key: string;
          title_ar: string;
          title_en: string;
          description_ar: string;
          description_en: string;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          slug: string;
          icon_key?: string;
          title_ar: string;
          title_en: string;
          description_ar?: string;
          description_en?: string;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
        Relationships: [];
      };
      process_steps: {
        Row: {
          id: string;
          title_ar: string;
          title_en: string;
          description_ar: string;
          description_en: string;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          title_ar: string;
          title_en: string;
          description_ar?: string;
          description_en?: string;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["process_steps"]["Insert"]>;
        Relationships: [];
      };
      faqs: {
        Row: {
          id: string;
          question_ar: string;
          question_en: string;
          answer_ar: string;
          answer_en: string;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          question_ar: string;
          question_en: string;
          answer_ar: string;
          answer_en: string;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["faqs"]["Insert"]>;
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          singleton: boolean;
          brand_name: string;
          whatsapp_number: string;
          contact_email: string;
          phone: string;
          facebook_url: string;
          instagram_url: string;
          tiktok_url: string;
          youtube_url: string;
          address_ar: string;
          address_en: string;
          working_hours_ar: string;
          working_hours_en: string;
          default_seo_title_ar: string;
          default_seo_title_en: string;
          default_seo_description_ar: string;
          default_seo_description_en: string;
          show_whatsapp_button: boolean;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          singleton?: boolean;
          brand_name?: string;
          whatsapp_number?: string;
          contact_email?: string;
          phone?: string;
          facebook_url?: string;
          instagram_url?: string;
          tiktok_url?: string;
          youtube_url?: string;
          address_ar?: string;
          address_en?: string;
          working_hours_ar?: string;
          working_hours_en?: string;
          default_seo_title_ar?: string;
          default_seo_title_en?: string;
          default_seo_description_ar?: string;
          default_seo_description_en?: string;
          show_whatsapp_button?: boolean;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["site_settings"]["Insert"]>;
        Relationships: [];
      };
      site_content: {
        Row: {
          id: string;
          key: string;
          value_ar: string;
          value_en: string;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          key: string;
          value_ar?: string;
          value_en?: string;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["site_content"]["Insert"]>;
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
          locale: "ar" | "en";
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
          locale?: "ar" | "en";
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
