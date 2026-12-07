import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// TODO: Add localized icons and theme colors once brand assets are ready.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    start_url: "/",
    display: "standalone",
  };
}
