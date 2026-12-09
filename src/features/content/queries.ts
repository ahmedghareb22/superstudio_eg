import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  FALLBACK_FAQS,
  FALLBACK_PACKAGES,
  FALLBACK_PROCESS_STEPS,
  FALLBACK_SERVICES,
  FALLBACK_SITE_CONTENT,
  FALLBACK_SITE_SETTINGS,
} from "@/config/fallbacks";
import type {
  FaqRecord,
  LocalizedSiteContentEntry,
  PackageRecord,
  ProcessStepRecord,
  ProjectRecord,
  ServiceRecord,
  SiteSettingsRecord,
} from "@/features/content/types";
import { CONTENT_TAGS } from "@/lib/cache/tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { PackageType } from "@/types/database";

const DEFAULT_CACHE_REVALIDATE_SECONDS = 300;

const fetchCachedSettings = unstable_cache(
  async (): Promise<SiteSettingsRecord> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return FALLBACK_SITE_SETTINGS;

    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("active", true)
        .limit(1)
        .maybeSingle();

      if (error || !data) {
        return FALLBACK_SITE_SETTINGS;
      }
      return data;
    } catch {
      return FALLBACK_SITE_SETTINGS;
    }
  },
  ["public-site-settings-v2"],
  {
    tags: [CONTENT_TAGS.settings],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

export const getSiteSettings = cache(async (): Promise<SiteSettingsRecord> => {
  return fetchCachedSettings();
});

const fetchCachedAllSiteContent = unstable_cache(
  async (): Promise<Record<string, LocalizedSiteContentEntry>> => {
    const merged: Record<string, LocalizedSiteContentEntry> = Object.fromEntries(
      Object.entries(FALLBACK_SITE_CONTENT).map(([key, value]) => [
        key,
        { key, valueAr: value.valueAr, valueEn: value.valueEn },
      ])
    );

    const supabase = createSupabasePublicClient();
    if (!supabase) return merged;

    try {
      const { data, error } = await supabase
        .from("site_content")
        .select("key, value_ar, value_en")
        .eq("active", true);

      if (error || !data) {
        return merged;
      }

      for (const row of data) {
        const fallback = merged[row.key];
        merged[row.key] = {
          key: row.key,
          valueAr: row.value_ar.trim() || fallback?.valueAr || "",
          valueEn: row.value_en.trim() || fallback?.valueEn || "",
        };
      }
      return merged;
    } catch {
      return merged;
    }
  },
  ["public-site-content-v2"],
  {
    tags: [CONTENT_TAGS.content],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

const getAllSiteContentCachedPerRequest = cache(async () => {
  return fetchCachedAllSiteContent();
});

export async function getSiteContent(
  keys?: readonly string[]
): Promise<Record<string, LocalizedSiteContentEntry>> {
  const all = await getAllSiteContentCachedPerRequest();
  if (!keys || keys.length === 0) {
    return all;
  }

  const subset: Record<string, LocalizedSiteContentEntry> = {};
  for (const key of keys) {
    const entry = all[key];
    if (entry) {
      subset[key] = entry;
    }
  }
  return subset;
}

const fetchCachedServices = unstable_cache(
  async (): Promise<ServiceRecord[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [...FALLBACK_SERVICES];

    try {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error || !data || data.length === 0) {
        return [...FALLBACK_SERVICES];
      }
      return data;
    } catch {
      return [...FALLBACK_SERVICES];
    }
  },
  ["public-services"],
  {
    tags: [CONTENT_TAGS.services],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

export const getServices = cache(async (): Promise<ServiceRecord[]> => {
  return fetchCachedServices();
});

const fetchCachedPackages = unstable_cache(
  async (): Promise<PackageRecord[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [...FALLBACK_PACKAGES];

    try {
      const { data, error } = await supabase
        .from("packages")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error || !data || data.length === 0) {
        return [...FALLBACK_PACKAGES];
      }
      return data;
    } catch {
      return [...FALLBACK_PACKAGES];
    }
  },
  ["public-packages"],
  {
    tags: [CONTENT_TAGS.packages],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

const getAllPackagesCachedPerRequest = cache(async (): Promise<PackageRecord[]> => {
  return fetchCachedPackages();
});

export async function getPackages(type?: PackageType): Promise<PackageRecord[]> {
  const all = await getAllPackagesCachedPerRequest();
  if (!type) return all;
  return all.filter((pkg) => pkg.type === type);
}

const fetchCachedProcessSteps = unstable_cache(
  async (): Promise<ProcessStepRecord[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [...FALLBACK_PROCESS_STEPS];

    try {
      const { data, error } = await supabase
        .from("process_steps")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error || !data || data.length === 0) {
        return [...FALLBACK_PROCESS_STEPS];
      }
      return data;
    } catch {
      return [...FALLBACK_PROCESS_STEPS];
    }
  },
  ["public-process-steps"],
  {
    tags: [CONTENT_TAGS.process],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

export const getProcessSteps = cache(async (): Promise<ProcessStepRecord[]> => {
  return fetchCachedProcessSteps();
});

const fetchCachedFaqs = unstable_cache(
  async (): Promise<FaqRecord[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [...FALLBACK_FAQS];

    try {
      const { data, error } = await supabase
        .from("faqs")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error || !data || data.length === 0) {
        return [...FALLBACK_FAQS];
      }
      return data;
    } catch {
      return [...FALLBACK_FAQS];
    }
  },
  ["public-faqs"],
  {
    tags: [CONTENT_TAGS.faqs],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

export const getFaqs = cache(async (): Promise<FaqRecord[]> => {
  return fetchCachedFaqs();
});

const fetchCachedPublishedProjects = unstable_cache(
  async (): Promise<ProjectRecord[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("status", "published")
        .eq("published", true)
        .eq("active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error || !data) {
        return [];
      }
      return data;
    } catch {
      return [];
    }
  },
  ["public-published-projects"],
  {
    tags: [CONTENT_TAGS.projects],
    revalidate: DEFAULT_CACHE_REVALIDATE_SECONDS,
  }
);

export const getPublishedProjects = cache(async (): Promise<ProjectRecord[]> => {
  return fetchCachedPublishedProjects();
});
