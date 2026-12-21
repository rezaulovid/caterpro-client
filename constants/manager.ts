import {
  CalendarCheck,
  CalendarRange,
  LayoutDashboard,
  Package,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { EventStage, ManagerEventAction } from "@/types/manager"
import type { BookingStatus } from "@/types/admin"

/** Canonical routes for the Catering Manager dashboard. */
export const managerRoutes = {
  overview: "/dashboard/manager",
  packages: "/dashboard/manager/packages",
  bookings: "/dashboard/manager/bookings",
  events: "/dashboard/manager/events",
  payments: "/dashboard/manager/payments",
  profile: "/dashboard/manager/profile",
  website: "/",
  login: "/login",
} as const

export interface ManagerNavItem {
  id: string
  label: string
  href: string
  icon: LucideIcon
  description: string
  /** Shows the pending booking-request count badge. */
  badge?: "pendingBookings"
}

/** Primary sections in the manager sidebar, in workflow order. */
export const managerNavItems: readonly ManagerNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: managerRoutes.overview,
    icon: LayoutDashboard,
    description: "Business at a glance",
  },
  {
    id: "packages",
    label: "My Packages",
    href: managerRoutes.packages,
    icon: Package,
    description: "Manage your catering packages",
  },
  {
    id: "bookings",
    label: "Booking Requests",
    href: managerRoutes.bookings,
    icon: CalendarCheck,
    description: "Review and respond to requests",
    badge: "pendingBookings",
  },
  {
    id: "events",
    label: "Events",
    href: managerRoutes.events,
    icon: CalendarRange,
    description: "Progress confirmed events",
  },
  {
    id: "payments",
    label: "Payments & Revenue",
    href: managerRoutes.payments,
    icon: Wallet,
    description: "Track received payments",
  },
  {
    id: "profile",
    label: "Business Profile",
    href: managerRoutes.profile,
    icon: Store,
    description: "Business and personal details",
  },
] as const

export const managerBrand = {
  name: "CaterPro",
  workspace: "Manager Dashboard",
  roleLabel: "Catering Manager",
  tagline: "Exceptional Catering. Unforgettable Moments.",
  copyright: `© ${new Date().getFullYear()} CaterPro. All rights reserved.`,
} as const

/** Default page size for manager tables. */
export const MANAGER_PAGE_SIZE = 8

/** Fixed food categories for embedded package menu items. */
export const MENU_FOOD_CATEGORIES = [
  "Main Course",
  "Appetizer",
  "Dessert",
  "Beverage",
] as const

export type MenuFoodCategory = (typeof MENU_FOOD_CATEGORIES)[number]

export interface EventStageTab {
  id: EventStage
  label: string
  description: string
  emptyTitle: string
  emptyDescription: string
}

export const EVENT_STAGE_TABS: readonly EventStageTab[] = [
  {
    id: "upcoming",
    label: "Upcoming",
    description: "Confirmed events getting ready",
    emptyTitle: "No upcoming events",
    emptyDescription:
      "Accepted booking requests will appear here so you can prepare for them.",
  },
  {
    id: "ongoing",
    label: "Ongoing",
    description: "Events currently in progress",
    emptyTitle: "No ongoing events",
    emptyDescription:
      "Move an upcoming event to In Progress when the event begins.",
  },
  {
    id: "completed",
    label: "Completed",
    description: "Finished events and their payment status",
    emptyTitle: "No completed events yet",
    emptyDescription:
      "Completed events will appear here. Completing an event lets the customer pay the full amount.",
  },
] as const

/**
 * Single next-step action for each progressable event status. The backend
 * enforces the exact same Confirmed → Preparation → In Progress → Completed
 * workflow and rejects skipping steps.
 */
export const MANAGER_EVENT_ACTIONS: Partial<
  Record<BookingStatus, ManagerEventAction>
> = {
  Confirmed: {
    label: "Start Preparation",
    shortLabel: "Preparation",
    description:
      "This moves the event to Preparation. The customer will be notified that you have started preparing for their event.",
    tone: "default",
  },
  Preparation: {
    label: "Move to In Progress",
    shortLabel: "In Progress",
    description:
      "This moves the event to In Progress. Only start this when the event is actively underway — the customer will be notified.",
    tone: "default",
  },
  "In Progress": {
    label: "Complete Event",
    shortLabel: "Completed",
    description:
      "This marks the event as Completed. Completing the event makes the customer eligible to pay the full booking amount through the payment gateway.",
    tone: "success",
  },
}
