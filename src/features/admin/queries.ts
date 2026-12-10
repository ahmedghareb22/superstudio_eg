import "server-only";
import { CONTENT_KEYS } from "@/config/content-keys";
import { FALLBACK_SITE_SETTINGS } from "@/config/fallbacks";
import { requireAdmin } from "@/features/auth/session";
import type {
  FaqRecord,
  PackageRecord,
  ProcessStepRecord,
  ProjectRecord,
  ServiceRecord,
  SiteSettingsRecord,
} from "@/features/content/types";
import type { LeadRecord } from "@/features/leads/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

export interface AdminDashboardData {
  newLeadsCount: number;
  publishedProjectsCount: number;
  activePackagesCount: number;
  activeServicesCount: number;
  recentLeads: LeadRecord[];
}

export interface AdminSiteContentRow {
  key: string;
  labelAr: string;
  defaultAr: string;
  defaultEn: string;
  multiline: boolean;
  valueAr: string;
  valueEn: string;
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();

    const [newLeadsRes, projectsRes, packagesRes, servicesRes, recentLeadsRes] =
      await Promise.all([
        supabase
          .from("leads")
          .select("id", { count: "exact", head: true })
          .eq("status", "new"),
        supabase
          .from("projects")
          .select("id", { count: "exact", head: true })
          .eq("published", true),
        supabase
          .from("packages")
          .select("id", { count: "exact", head: true })
          .eq("active", true),
        supabase
          .from("services")
          .select("id", { count: "exact", head: true })
          .eq("active", true),
        supabase
          .from("leads")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

    return {
      newLeadsCount: newLeadsRes.count ?? 0,
      publishedProjectsCount: projectsRes.count ?? 0,
      activePackagesCount: packagesRes.count ?? 0,
      activeServicesCount: servicesRes.count ?? 0,
      recentLeads: recentLeadsRes.data ?? [],
    };
  } catch (err) {
    console.error("Failed to fetch admin dashboard data.", {
      reason: err instanceof Error ? err.message : "Unknown error",
    });
    return {
      newLeadsCount: 0,
      publishedProjectsCount: 0,
      activePackagesCount: 0,
      activeServicesCount: 0,
      recentLeads: [],
    };
  }
}

export async function getAdminPackages(): Promise<PackageRecord[]> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("packages")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getAdminServices(): Promise<ServiceRecord[]> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getAdminProcessSteps(): Promise<ProcessStepRecord[]> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("process_steps")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getAdminFaqs(): Promise<FaqRecord[]> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("faqs")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getAdminSiteContentRows(): Promise<AdminSiteContentRow[]> {
  await requireAdmin();
  let storedMap = new Map<string, { key: string; value_ar: string; value_en: string }>();

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("site_content")
      .select("key, value_ar, value_en");
    storedMap = new Map((data ?? []).map((row) => [row.key, row]));
  } catch {
    storedMap = new Map();
  }

  return CONTENT_KEYS.map((def) => {
    const existing = storedMap.get(def.key);
    return {
      key: def.key,
      labelAr: def.labelAr,
      defaultAr: def.defaultAr,
      defaultEn: def.defaultEn,
      multiline: Boolean("multiline" in def && def.multiline),
      valueAr: existing ? existing.value_ar : def.defaultAr,
      valueEn: existing ? existing.value_en : def.defaultEn,
    };
  });
}

export async function getAdminSiteSettings(): Promise<SiteSettingsRecord> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return FALLBACK_SITE_SETTINGS;
    }
    return data;
  } catch {
    return FALLBACK_SITE_SETTINGS;
  }
}

export async function getAdminProjects(): Promise<ProjectRecord[]> {
  await requireAdmin();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getAdminProjectById(id: string): Promise<ProjectRecord | null> {
  await requireAdmin();
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", parsed.data)
      .maybeSingle();

    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
