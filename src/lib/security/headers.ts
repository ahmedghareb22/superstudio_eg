export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

export interface CspOptions {
  nonce: string;
  isDev?: boolean;
  supabaseUrl?: string;
}

function getOrigin(urlValue?: string): string | null {
  if (!urlValue) {
    return null;
  }
  try {
    return new URL(urlValue).origin;
  } catch {
    return null;
  }
}

export function buildCspHeader({
  nonce,
  isDev = false,
  supabaseUrl,
}: CspOptions): string {
  const supabaseOrigin = getOrigin(supabaseUrl);
  const supabaseWsOrigin = supabaseOrigin
    ? supabaseOrigin.replace(/^https:/, "wss:").replace(/^http:/, "ws:")
    : null;

  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(" ");

  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    ...(supabaseOrigin ? [supabaseOrigin] : []),
  ].join(" ");

  const connectSrc = [
    "'self'",
    ...(supabaseOrigin ? [supabaseOrigin] : []),
    ...(supabaseWsOrigin ? [supabaseWsOrigin] : []),
  ].join(" ");

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src ${imgSrc}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ];

  return directives.join("; ");
}

export function getStaticSecurityHeaders(): SecurityHeaderEntry[] {
  return [
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    },
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
  ];
}

export function getSecurityHeaders(options: CspOptions): SecurityHeaderEntry[] {
  return [
    {
      key: "Content-Security-Policy",
      value: buildCspHeader(options),
    },
    ...getStaticSecurityHeaders(),
  ];
}
