import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// TODO: Pull published project slugs dynamically from features/portfolio/queries.ts.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "/services", "/packages", "/portfolio", "/about", "/contact"];

  return staticPaths.map((path) => ({
    url: `${siteConfig.url}${path || "/"}`,
    lastModified: new Date(),
  }));
}
