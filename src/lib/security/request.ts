import "server-only";
import { headers } from "next/headers";
import { siteConfig } from "@/config/site";

function buildAllowedHosts(reqHeaders: Headers): Set<string> {
  const allowed = new Set<string>();

  const addHostHeader = (raw: string | null) => {
    if (!raw) return;
    for (const part of raw.split(",")) {
      const normalized = part.trim().toLowerCase();
      if (normalized) {
        allowed.add(normalized);
      }
    }
  };

  addHostHeader(reqHeaders.get("x-forwarded-host"));
  addHostHeader(reqHeaders.get("host"));

  const addUrlHost = (rawUrl?: string) => {
    const trimmed = rawUrl?.trim();
    if (!trimmed) return;
    try {
      allowed.add(new URL(trimmed).host.toLowerCase());
    } catch {
      // Ignore malformed configured URLs
    }
  };

  addUrlHost(process.env.APP_URL);
  addUrlHost(siteConfig.url);

  return allowed;
}

function matchesAllowedHost(headerUrl: string, allowedHosts: Set<string>): boolean {
  try {
    const parsed = new URL(headerUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return allowedHosts.has(parsed.host.toLowerCase());
  } catch {
    return false;
  }
}

export async function verifySameOrigin(): Promise<boolean> {
  const reqHeaders = await headers();
  const allowedHosts = buildAllowedHosts(reqHeaders);

  const origin = reqHeaders.get("origin")?.trim();
  if (origin) {
    if (matchesAllowedHost(origin, allowedHosts)) {
      return true;
    }
    console.warn("Rejected request: Origin host mismatch.");
    return false;
  }

  const referer = reqHeaders.get("referer")?.trim();
  if (referer) {
    if (matchesAllowedHost(referer, allowedHosts)) {
      return true;
    }
    console.warn("Rejected request: Referer host mismatch.");
    return false;
  }

  console.warn("Rejected state-changing request: missing Origin and Referer headers.");
  return false;
}

export async function getClientIp(): Promise<string> {
  const reqHeaders = await headers();
  const forwardedFor = reqHeaders.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return reqHeaders.get("x-real-ip")?.trim() || "unknown";
}
