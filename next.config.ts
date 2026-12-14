import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { getStaticSecurityHeaders } from "./src/lib/security/headers";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

function getAllowedImagePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const patterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (supabaseUrl) {
    try {
      const parsed = new URL(supabaseUrl);
      patterns.push({
        protocol: parsed.protocol === "http:" ? "http" : "https",
        hostname: parsed.hostname,
        pathname: "/storage/v1/object/public/**",
      });
    } catch {
      // Invalid URL will be rejected by src/lib/env.ts at validation time
    }
  }

  return patterns;
}

function getAllowedDevOrigins(): string[] {
  const origins = ["*.run.app", "localhost", "127.0.0.1"];
  const appUrl = process.env.APP_URL;

  if (appUrl) {
    try {
      origins.push(new URL(appUrl).hostname);
    } catch {
      // Ignore malformed APP_URL
    }
  }

  return origins;
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: getAllowedDevOrigins(),
  images: {
    remotePatterns: getAllowedImagePatterns(),
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: getStaticSecurityHeaders(),
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
