// TODO: Populate navigation items and footer links once UI layout is implemented.

export interface NavItem {
  key: string;
  href: string;
}

export const mainNavItems: readonly NavItem[] = [
  { key: "home", href: "/" },
  { key: "services", href: "/services" },
  { key: "packages", href: "/packages" },
  { key: "portfolio", href: "/portfolio" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
];
