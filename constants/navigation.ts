import type { UserRole } from "@/types/auth"
import type {
  AccountNavItem,
  ContactDetail,
  FooterLinkGroup,
  NavItem,
  NavLink,
  SocialLink,
} from "@/types/navigation"

/**
 * Central place for every brand link, label and configurable value used by the
 * Navbar and Footer. Components only consume these structures — never hardcode
 * routes or copy in JSX.
 */

export const siteConfig = {
  name: "CaterPro",
  tagline: "Exceptional Catering. Unforgettable Moments.",
  description:
    "Discover exceptional catering experiences for weddings, corporate events, birthdays and every special celebration.",
} as const

/** Internal routes used across the public site. */
export const routes = {
  home: "/",
  packages: "/packages",
  about: "/about",
  contact: "/contact",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  dashboard: "/dashboard",
  profile: "/profile",
  privacyPolicy: "/privacy-policy",
  terms: "/terms",
  search: "/search",
} as const

/**
 * Landing page for each CaterPro role after authentication. Kept in one map so
 * the login page and future route guards agree on where every role belongs.
 * Destinations are always server-side constants — never user-supplied URLs.
 */
export const roleHomeRoutes: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  catering_manager: "/dashboard/manager",
  customer: "/dashboard/customer",
}

/** Builds a `/packages` URL, optionally filtered by occasion category. */
export function getPackagesHref(category?: string): string {
  return category
    ? `${routes.packages}?category=${encodeURIComponent(category)}`
    : routes.packages
}

const cateringServiceRoutes: Record<string, string> = {
  wedding: "/catering-services/wedding-catering",
  corporate: "/catering-services/corporate-catering",
  birthday: "/catering-services/birthday-catering",
  outdoor: "/catering-services/outdoor-events",
}

/** Returns a dedicated service page when one exists, otherwise a category listing. */
export function getCateringServiceHref(categorySlug: string): string {
  return cateringServiceRoutes[categorySlug] ?? getPackagesHref(categorySlug)
}

/** Builds the `/search` URL for the navbar search trigger. */
export function getSearchHref(query: string): string {
  return `${routes.search}?q=${encodeURIComponent(query)}`
}

/** Occasion-based package links, reused by the dropdown and the footer. */
export const serviceLinks: NavLink[] = [
  { label: "Wedding Catering", href: getCateringServiceHref("wedding") },
  { label: "Corporate Catering", href: getCateringServiceHref("corporate") },
  { label: "Birthday Catering", href: getCateringServiceHref("birthday") },
  { label: "Outdoor Events", href: getCateringServiceHref("outdoor") },
]

/** Link shown at the end of the Catering Services dropdown / submenu. */
export const viewAllPackagesLink: NavLink = {
  label: "View All Packages",
  href: routes.packages,
}

/** Primary desktop + mobile navigation. */
export const mainNavItems: NavItem[] = [
  { label: "Home", href: routes.home },
  {
    label: "Catering Services",
    href: routes.packages,
    children: serviceLinks,
  },
  { label: "About Us", href: routes.about },
  { label: "Contact", href: routes.contact },
]

/** Signed-out calls to action. */
export const authLinks: { login: NavLink; register: NavLink } = {
  login: { label: "Login", href: routes.login },
  register: { label: "Register", href: routes.register },
}

/** Signed-in account menu links. */
export const accountNavItems: AccountNavItem[] = [
  { label: "Dashboard", href: routes.dashboard, icon: "dashboard" },
  { label: "Profile", href: routes.profile, icon: "profile" },
]

export const accountMenuLabels = {
  logout: "Logout",
  trigger: "Open account menu",
  menu: "Account menu",
  navigation: "Account navigation",
} as const

/** Ordered footer link columns (Quick Links, Our Services). */
export const footerLinkGroups: FooterLinkGroup[] = [
  {
    id: "quick-links",
    title: "Quick Links",
    links: mainNavItems.map(({ label, href }) => ({ label, href })),
  },
  {
    id: "services",
    title: "Our Services",
    links: serviceLinks,
  },
]

export const footerContent = {
  contactTitle: "Contact Information",
  newsletterTitle: "Subscribe to our Newsletter",
  newsletterDescription: "Get the latest updates and offers.",
} as const

/** Replace these placeholders only after verified business details are available. */
export const contactDetails: ContactDetail[] = [
  {
    id: "email",
    label: "Email Support",
    value: "Not configured yet",
    isPlaceholder: true,
  },
  {
    id: "phone",
    label: "Phone Support",
    value: "Not configured yet",
    isPlaceholder: true,
  },
  {
    id: "address",
    label: "Office Address",
    value: "Not configured yet",
    isPlaceholder: true,
  },
  {
    id: "hours",
    label: "Business Hours",
    value: "Not configured yet",
    isPlaceholder: true,
  },
]

/**
 * Placeholder social links — point them at CaterPro's real profiles before
 * launch. Only the platform home pages are referenced for now.
 */
export const socialLinks: SocialLink[] = [
  { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
  { label: "Instagram", href: "https://www.instagram.com/", icon: "instagram" },
  { label: "X", href: "https://x.com/", icon: "x" },
  { label: "YouTube", href: "https://www.youtube.com/", icon: "youtube" },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: "linkedin" },
]

/** Links in the footer's bottom bar. */
export const footerLegalLinks: NavLink[] = [
  { label: "Privacy Policy", href: routes.privacyPolicy },
  { label: "Terms & Conditions", href: routes.terms },
]

/** Search trigger copy. */
export const searchContent = {
  triggerLabel: "Search catering packages",
  title: "Search CaterPro",
  inputLabel: "Search packages",
  placeholder: "Search packages or occasions…",
  hint: "Find packages by name or occasion.",
  submitLabel: "Search",
  closeLabel: "Close search",
} as const

/**
 * Returns true when `href` matches the active pathname. Query strings are
 * ignored, so `/packages?category=wedding` keeps "Catering Services" active.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  const target = href.split("?")[0]

  if (target === routes.home) {
    return pathname === routes.home
  }

  if (
    target === routes.packages &&
    pathname.startsWith("/catering-services/")
  ) {
    return true
  }

  return pathname === target || pathname.startsWith(`${target}/`)
}
