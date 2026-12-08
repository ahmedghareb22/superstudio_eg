export type NavKey = "services" | "packages" | "work" | "process" | "faq" | "contact";

export interface NavItem {
  key: NavKey;
  href: string;
}

export const homeAnchorNavItems: readonly NavItem[] = [
  { key: "services", href: "/#services" },
  { key: "packages", href: "/#packages" },
  { key: "work", href: "/#work" },
  { key: "process", href: "/#process" },
  { key: "faq", href: "/#faq" },
];

export const footerNavItems: readonly NavItem[] = [
  ...homeAnchorNavItems,
  { key: "contact", href: "/#contact" },
];
