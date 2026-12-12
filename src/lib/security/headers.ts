export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

export interface CspOptions {
  nonce: string;
  isDev?: boolean;
  isPreview?: boolean;
  supabaseUrl?: string;
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
}

export function isPreviewEnvironment(): boolean {
  if (isProductionRuntime()) {
    return false;
  }
  return process.env.NODE_ENV !== "production";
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
  isDev = !isProductionRuntime(),
  isPreview = isPreviewEnvironment(),
  supabaseUrl,
}: CspOptions): string {
  const supabaseOrigin = getOrigin(supabaseUrl);
  const supabaseWsOrigin = supabaseOrigin
    ? supabaseOrigin.replace(/^https:/, "wss:").replace(/^http:/, "ws:")
    : null;

  const isProd = isProductionRuntime();
  const allowDevRelaxations = !isProd && (isDev || isPreview);

  const scriptSrc = allowDevRelaxations
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : ["'self'", `'nonce-${nonce}'`].join(" ");

  const styleSrc = "'self' 'unsafe-inline'";

  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    ...(supabaseOrigin ? [supabaseOrigin] : []),
  ].join(" ");

  const connectSrc = [
    "'self'",
    ...(allowDevRelaxations ? ["ws:", "wss:"] : []),
    ...(supabaseOrigin ? [supabaseOrigin] : []),
    ...(supabaseWsOrigin ? [supabaseWsOrigin] : []),
  ].join(" ");

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    `img-src ${imgSrc}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    ...(allowDevRelaxations ? [] : ["frame-ancestors 'none'"]),
    "form-action 'self'",
    ...(allowDevRelaxations ? [] : ["upgrade-insecure-requests"]),
  ];

  return directives.join("; ");
}

export function getStaticSecurityHeaders(
  isPreview = isPreviewEnvironment()
): SecurityHeaderEntry[] {
  const enforceFrameDeny = isProductionRuntime() || !isPreview;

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
    ...(enforceFrameDeny
      ? [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ]
      : []),
  ];
}

export function getSecurityHeaders(options: CspOptions): SecurityHeaderEntry[] {
  const isPreview = isProductionRuntime()
    ? false
    : (options.isPreview ?? isPreviewEnvironment());
  return [
    {
      key: "Content-Security-Policy",
      value: buildCspHeader({ ...options, isPreview }),
    },
    ...getStaticSecurityHeaders(isPreview),
  ];
}
