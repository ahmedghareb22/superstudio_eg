import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { isIndexingAllowed } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexingAllowed()) {
    return [];
  }

  const arUrl = `${siteConfig.url}/`;
  const enUrl = `${siteConfig.url}/en`;
  const lastModified = new Date();
  const alternates = {
    languages: {
      ar: arUrl,
      en: enUrl,
      "x-default": arUrl,
    },
  };

  return [
    {
      url: arUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      alternates,
    },
    {
      url: enUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates,
    },
  ];
}
