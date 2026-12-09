import "server-only";
import { headers } from "next/headers";
import { siteConfig } from "@/config/site";

export async function verifySameOrigin(): Promise<boolean> {
  const reqHeaders = await headers();
  const origin = reqHeaders.get("origin");
  if (!origin) {
    return true;
  }

  const rawForwardedHost = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host");
  const forwardedHost = rawForwardedHost?.split(",")[0]?.trim().toLowerCase();

  try {
    const originHost = new URL(origin).host.toLowerCase();
    if (forwardedHost && originHost === forwardedHost) {
      return true;
    }

    const appUrl = process.env.APP_URL?.trim();
    if (appUrl && originHost === new URL(appUrl).host.toLowerCase()) {
      return true;
    }

    const configuredHost = new URL(siteConfig.url).host.toLowerCase();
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
