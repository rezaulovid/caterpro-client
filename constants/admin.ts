import {
  BarChart3,
  CalendarCheck,
  ChefHat,
  LayoutDashboard,
  Package,
  Settings,
  Tags,
  UserRound,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type {
  AdminRole,
  BookingStatus,
  ManagerApprovalStatus,
  PackageStatus,
  PaymentStatus,
  TransactionStatus,
} from "@/types/admin"

/** Canonical admin routes. Sidebar, header menus and quick actions share these. */
export const adminRoutes = {
  overview: "/dashboard/admin",
  analytics: "/dashboard/admin/analytics",
  managers: "/dashboard/admin/managers",
  customers: "/dashboard/admin/customers",
  packages: "/dashboard/admin/packages",
  categories: "/dashboard/admin/categories",
  bookings: "/dashboard/admin/bookings",
  transactions: "/dashboard/admin/transactions",
  settings: "/dashboard/admin/settings",
  profile: "/dashboard/admin/profile",
  login: "/login",
} as const

export interface AdminNavItem {
  id: string
  label: string
  href: string
  icon: LucideIcon
  description: string
}

/** Primary sidebar navigation, in the order approved in the design. */
export const adminNavItems: readonly AdminNavItem[] = [
  {
    id: "overview",
    label: "Dashboard",
    href: adminRoutes.overview,
    icon: LayoutDashboard,
    description: "Platform overview",
  },
  {
    id: "analytics",
    label: "Analytics",
    href: adminRoutes.analytics,
    icon: BarChart3,
    description: "Revenue and booking insights",
  },
  {
    id: "managers",
    label: "Managers",
    href: adminRoutes.managers,
    icon: ChefHat,
    description: "Review catering managers",
  },
  {
    id: "customers",
    label: "Customers",
    href: adminRoutes.customers,
    icon: UsersRound,
    description: "Manage customer accounts",
  },
  {
    id: "packages",
    label: "Packages",
    href: adminRoutes.packages,
    icon: Package,
    description: "Moderate catering packages",
  },
  {
    id: "categories",
    label: "Categories",
    href: adminRoutes.categories,
    icon: Tags,
    description: "Organise package categories",
  },
  {
    id: "bookings",
    label: "Bookings",
    href: adminRoutes.bookings,
    icon: CalendarCheck,
    description: "Monitor every booking",
  },
  {
    id: "transactions",
    label: "Transactions",
    href: adminRoutes.transactions,
    icon: Wallet,
    description: "Track payments and revenue",
  },
  {
    id: "settings",
    label: "Settings",
    href: adminRoutes.settings,
    icon: Settings,
    description: "Account and security",
  },
  {
    id: "profile",
    label: "Profile",
    href: adminRoutes.profile,
    icon: UserRound,
    description: "Your administrator profile",
  },
] as const

export const adminBrand = {
  name: "CaterPro",
  tagline: "Serve Better, Celebrate More.",
  promoTitle: "Premium Catering for Every Occasion",
  promoDescription:
    "Curated menus and trusted partners for weddings, corporate events and every celebration.",
  promoAction: "View Packages",
  copyright: `© ${new Date().getFullYear()} CaterPro. All rights reserved.`,
} as const

/** Default page size for admin tables. */
export const ADMIN_PAGE_SIZE = 8

/** Date-range choices for dashboard and analytics (in months). */
export const ADMIN_RANGE_OPTIONS = [
  { value: 3, label: "Last 3 months" },
  { value: 6, label: "Last 6 months" },
  { value: 12, label: "Last 12 months" },
] as const

export type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "orange"
  | "violet"
  | "forest"

const BOOKING_STATUS_TONES: Record<BookingStatus, StatusTone> = {
  Pending: "warning",
  Confirmed: "info",
  Preparation: "violet",
  "In Progress": "orange",
  Completed: "success",
  Rejected: "danger",
  Cancelled: "neutral",
}

export function getBookingStatusTone(status: string): StatusTone {
  return BOOKING_STATUS_TONES[status as BookingStatus] ?? "neutral"
}

const PAYMENT_STATUS_TONES: Record<PaymentStatus, StatusTone> = {
  Unpaid: "neutral",
  Pending: "warning",
  Paid: "success",
  Failed: "danger",
  Refunded: "info",
}

export function getPaymentStatusTone(status: string): StatusTone {
  return PAYMENT_STATUS_TONES[status as PaymentStatus] ?? "neutral"
}

const TRANSACTION_STATUS_TONES: Record<TransactionStatus, StatusTone> = {
  Pending: "warning",
  Paid: "success",
  Failed: "danger",
  Refunded: "info",
}

export function getTransactionStatusTone(status: string): StatusTone {
  return TRANSACTION_STATUS_TONES[status as TransactionStatus] ?? "neutral"
}

const APPROVAL_TONES: Record<ManagerApprovalStatus, StatusTone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
}

export function getApprovalTone(status: string): StatusTone {
  return APPROVAL_TONES[status as ManagerApprovalStatus] ?? "neutral"
}

const ROLE_TONES: Record<AdminRole, StatusTone> = {
  admin: "forest",
  manager: "orange",
  customer: "info",
}

export function getRoleTone(role: string): StatusTone {
  return ROLE_TONES[role as AdminRole] ?? "neutral"
}

const PACKAGE_STATUS_TONES: Record<PackageStatus, StatusTone> = {
  published: "success",
  draft: "warning",
  archived: "neutral",
}

export function getPackageStatusTone(status: string): StatusTone {
  return PACKAGE_STATUS_TONES[status as PackageStatus] ?? "neutral"
}

/** Colour-blind-friendly series colours for booking-status charts. */
export const BOOKING_STATUS_COLORS: Record<string, string> = {
  Pending: "#e69a32",
  Confirmed: "#2f7f6f",
  Preparation: "#4a7fb5",
  "In Progress": "#8b6fc7",
  Completed: "#064e3b",
  Rejected: "#dc4c4c",
  Cancelled: "#9aa59f",
}

export const BOOKING_STATUS_ORDER: readonly BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
]

export const BOOKING_STATUS_OPTIONS = BOOKING_STATUS_ORDER.map((status) => ({
  value: status,
  label: status,
}))

export const PAYMENT_STATUS_OPTIONS: readonly PaymentStatus[] = [
  "Unpaid",
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
]

export const TRANSACTION_STATUS_OPTIONS: readonly TransactionStatus[] = [
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
]

export const PACKAGE_STATUS_OPTIONS: readonly PackageStatus[] = [
  "published",
  "draft",
  "archived",
]

export const ROLE_OPTIONS: ReadonlyArray<{ value: AdminRole; label: string }> = [
  { value: "customer", label: "Customer" },
  { value: "manager", label: "Catering Manager" },
  { value: "admin", label: "Administrator" },
]
