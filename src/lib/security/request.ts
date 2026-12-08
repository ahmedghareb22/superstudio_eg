import "server-only";
import { headers } from "next/headers";
import { siteConfig } from "@/config/site";

export async function verifySameOrigin(): Promise<boolean> {
  const reqHeaders = await headers();
  const origin = reqHeaders.get("origin");
  if (!origin) {
    return true;
  }

  const forwardedHost = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host");
  try {
    const originHost = new URL(origin).host;
    if (forwardedHost && originHost === forwardedHost) {
      return true;
    }
    const configuredHost = new URL(siteConfig.url).host;
    return originHost === configuredHost;
  } catch {
    return false;
  }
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
