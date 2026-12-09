import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { isIndexingAllowed } from "@/lib/env";

export const dynamic = "force-dynamic";

// TODO: Pull published project slugs dynamically from features/portfolio/queries.ts.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexingAllowed()) {
    return [];
  }

  const staticPaths = ["", "/services", "/packages", "/portfolio", "/about", "/contact"];

  return staticPaths.map((path) => ({
    url: `${siteConfig.url}${path || "/"}`,
    lastModified: new Date(),
  }));
}
