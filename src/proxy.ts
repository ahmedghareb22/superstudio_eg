import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { getSecurityHeaders, isProductionRuntime } from "@/lib/security/headers";

const handleI18nRouting = createIntlMiddleware(routing);

const STUB_ROUTE_HASH: Record<string, string> = {
  services: "#services",
  packages: "#packages",
  portfolio: "#work",
  contact: "#contact",
  about: "",
};

function buildRequestSecurityHeaders(nonce: string) {
  return getSecurityHeaders({
    nonce,
    isDev: !isProductionRuntime(),
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  });
}

function applySecurityHeaders(
  response: NextResponse,
  nonce: string,
  headers: ReturnType<typeof buildRequestSecurityHeaders>
): NextResponse {
  for (const header of headers) {
    response.headers.set(header.key, header.value);
  }
  response.headers.set("x-nonce", nonce);

  return response;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const securityHeaders = buildRequestSecurityHeaders(nonce);
  const cspHeader =
    securityHeaders.find((header) => header.key === "Content-Security-Policy")?.value ??
    "";

  const stubMatch = pathname.match(
    /^\/(?:(ar|en)\/)?(services|packages|portfolio|about|contact)\/?$/i
  );
  if (stubMatch) {
    const matchedLocale = stubMatch[1]?.toLowerCase();
    const matchedSection = stubMatch[2]!.toLowerCase();
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = matchedLocale === "en" ? "/en" : "/";
    redirectUrl.hash = STUB_ROUTE_HASH[matchedSection] ?? "";
    return applySecurityHeaders(
      NextResponse.redirect(redirectUrl, 307),
      nonce,
      securityHeaders
    );
  }

  const localePrefixedAdmin = pathname.match(/^\/(?:ar|en)(\/admin(?:\/.*)?)$/i)?.[1];
  if (localePrefixedAdmin) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/admin${localePrefixedAdmin.slice("/admin".length)}`;
    const response = applySecurityHeaders(
      NextResponse.redirect(redirectUrl, 307),
      nonce,
      securityHeaders
    );
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  if (/^\/admin(?:\/.*)?$/i.test(pathname) && !pathname.startsWith("/admin")) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/admin${pathname.slice("/admin".length)}`;
    const response = applySecurityHeaders(
      NextResponse.redirect(redirectUrl, 307),
      nonce,
      securityHeaders
    );
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  if (cspHeader) {
    requestHeaders.set("Content-Security-Policy", cspHeader);
  }

  if (pathname.startsWith("/api") || pathname.startsWith("/admin")) {
    const response = applySecurityHeaders(
      NextResponse.next({ request: { headers: requestHeaders } }),
      nonce,
      securityHeaders
    );
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  if (pathname === "/opengraph-image" || pathname === "/opengraph-image/") {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = "/ar/opengraph-image";
    return applySecurityHeaders(
      NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } }),
      nonce,
      securityHeaders
    );
  }

  const intlRequest = new NextRequest(request, { headers: requestHeaders });
  const response = handleI18nRouting(intlRequest);
  return applySecurityHeaders(response, nonce, securityHeaders);
}

export const config = {
  matcher: [
    "/((?!_next/|favicon.ico|icon|apple-icon|(?:ar|en)/opengraph-image|(?:ar|en)/twitter-image|.*\\..*).*)",
  ],
};
