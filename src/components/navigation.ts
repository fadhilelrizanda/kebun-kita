export type NavIconName = "overview" | "map" | "calendar" | "harvest" | "season";

export type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
};

/** The five dashboard destinations, in sidebar order. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Ringkasan", icon: "overview" },
  { href: "/peta", label: "Peta petak", icon: "map" },
  { href: "/kalender", label: "Kalender", icon: "calendar" },
  { href: "/panen", label: "Panen", icon: "harvest" },
  { href: "/musim", label: "Musim", icon: "season" },
];

/** Root matches exactly; nested routes keep their section active. */
export function isActivePath(currentPath: string, href: string): boolean {
  if (href === "/") return currentPath === "/";
  return currentPath === href || currentPath.startsWith(`${href}/`);
}

/** Header title for a pathname; unknown routes fall back to the product name. */
export function pageTitle(pathname: string): string {
  return NAV_ITEMS.find((item) => isActivePath(pathname, item.href))?.label ?? "Kebun Kita";
}
