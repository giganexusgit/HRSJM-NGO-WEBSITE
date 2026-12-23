import { UI_LABELS } from "./labels";

export interface NavigationItem {
  label: string;
  href: string;
  children?: NavigationItem[];
  external?: boolean;
}

export const primaryNavigation: NavigationItem[] = [
  { label: UI_LABELS.navigation.home, href: "/" },
  { label: UI_LABELS.navigation.about, href: "/about" },
  { label: UI_LABELS.navigation.rights, href: "/rights" },
  { label: "Petitions", href: "/petitions" },
  { label: UI_LABELS.navigation.whatHrsjmDoes, href: "/what-hrsjm-does" },
];

export const secondaryNavigation: NavigationItem[] = [
  { label: UI_LABELS.navigation.membership, href: "/membership" },
  { label: UI_LABELS.navigation.donations, href: "/donation" },
  { label: UI_LABELS.navigation.complaints, href: "/complaint" },
  { label: UI_LABELS.navigation.events, href: "/events" },
  { label: UI_LABELS.navigation.newsBlog, href: "/blog" },
  { label: UI_LABELS.navigation.contact, href: "/contact" },
];

export const mainNavigation: NavigationItem[] = [...primaryNavigation, ...secondaryNavigation];