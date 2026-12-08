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

export function isPreviewEnvironment(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }
  const appUrl = process.env.APP_URL ?? "";
  return appUrl.includes(".run.app") || process.env.ALLOW_PREVIEW_IFRAME === "true";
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
  isPreview = isPreviewEnvironment(),
  supabaseUrl,
}: CspOptions): string {
  const supabaseOrigin = getOrigin(supabaseUrl);
  const supabaseWsOrigin = supabaseOrigin
    ? supabaseOrigin.replace(/^https:/, "wss:").replace(/^http:/, "ws:")
    : null;

  const scriptSrc =
    isDev || isPreview
      ? "'self' 'unsafe-inline' 'unsafe-eval'"
      : ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"].join(" ");

  const styleSrc =
    isDev || isPreview ? "'self' 'unsafe-inline'" : `'self' 'nonce-${nonce}'`;

  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    ...(supabaseOrigin ? [supabaseOrigin] : []),
  ].join(" ");

  const connectSrc = [
    "'self'",
    ...(isDev ? ["ws:", "wss:"] : []),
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
    ...(isPreview ? [] : ["frame-ancestors 'none'"]),
    "form-action 'self'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ];

  return directives.join("; ");
}

export function getStaticSecurityHeaders(
  isPreview = isPreviewEnvironment()
): SecurityHeaderEntry[] {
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
    ...(isPreview
      ? []
      : [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ]),
  ];
}

export function getSecurityHeaders(options: CspOptions): SecurityHeaderEntry[] {
  const isPreview = options.isPreview ?? isPreviewEnvironment();
  return [
    {
      key: "Content-Security-Policy",
      value: buildCspHeader({ ...options, isPreview }),
    },
    ...getStaticSecurityHeaders(isPreview),
  ];
}
