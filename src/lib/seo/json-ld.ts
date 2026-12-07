// TODO: Implement Organization, WebSite, Service, and BreadcrumbList JSON-LD builders.

export interface JsonLdDocument {
  "@context": "https://schema.org";
  "@type": string;
  [key: string]: unknown;
}

export function buildOrganizationJsonLd(siteUrl: string, name: string): JsonLdDocument {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: siteUrl,
  };
}
