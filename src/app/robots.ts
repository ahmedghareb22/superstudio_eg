import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { isIndexingAllowed } from "@/lib/env";

export const dynamic = "force-dynamic";

// Disallow all crawling unless ALLOW_INDEXING is explicitly "true".
export default function robots(): MetadataRoute.Robots {
  if (!isIndexingAllowed()) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
