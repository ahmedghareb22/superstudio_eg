import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { getSecurityHeaders } from "@/lib/security/headers";

const handleI18nRouting = createIntlMiddleware(routing);

function applySecurityHeaders(response: NextResponse, nonce: string): NextResponse {
  const headers = getSecurityHeaders({
    nonce,
    isDev: process.env.NODE_ENV !== "production",
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  });

  for (const header of headers) {
    response.headers.set(header.key, header.value);
  }
  response.headers.set("x-nonce", nonce);
  response.headers.set("x-middleware-request-x-nonce", nonce);

  return response;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const localePrefixedAdmin = pathname.match(/^\/(?:ar|en)(\/admin(?:\/.*)?)$/i)?.[1];
  if (localePrefixedAdmin) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/admin${localePrefixedAdmin.slice("/admin".length)}`;
    return applySecurityHeaders(NextResponse.redirect(redirectUrl, 307), nonce);
  }

  if (/^\/admin(?:\/.*)?$/i.test(pathname) && !pathname.startsWith("/admin")) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/admin${pathname.slice("/admin".length)}`;
    return applySecurityHeaders(NextResponse.redirect(redirectUrl, 307), nonce);
  }

  if (pathname.startsWith("/api") || pathname.startsWith("/admin")) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    return applySecurityHeaders(
      NextResponse.next({ request: { headers: requestHeaders } }),
      nonce
    );
  }

  const response = handleI18nRouting(request);
  return applySecurityHeaders(response, nonce);
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|.*\\..*).*)"],
};
