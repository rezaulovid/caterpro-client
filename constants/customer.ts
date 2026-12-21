import {
  CalendarCheck,
  LayoutDashboard,
  UtensilsCrossed,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import {
  BOOKING_STATUS_OPTIONS,
  BOOKING_STATUS_ORDER,
  getBookingStatusTone,
  getPaymentStatusTone,
  getTransactionStatusTone,
  PAYMENT_STATUS_OPTIONS,
  TRANSACTION_STATUS_OPTIONS,
} from "@/constants/admin"
import type { BookingStatus } from "@/types/customer"

/** Canonical customer dashboard routes. Sidebar, header menus and CTAs share these. */
export const customerRoutes = {
  overview: "/dashboard/customer",
  packages: "/dashboard/customer/packages",
  bookings: "/dashboard/customer/bookings",
  payments: "/dashboard/customer/payments",
  profile: "/dashboard/customer/profile",
  login: "/login",
  website: "/",
} as const

/** Builds the booking details route for a booking id. */
export function customerBookingDetailsRoute(bookingId: string): string {
  return `${customerRoutes.bookings}/${encodeURIComponent(bookingId)}`
}

/** Builds the secure payment page route for a booking id. */
export function customerPaymentRoute(bookingId: string): string {
  return `/payment/${encodeURIComponent(bookingId)}`
}

export interface CustomerNavItem {
  id: string
  label: string
  href: string
  icon: LucideIcon
  description: string
}

/** The five primary sections of the customer workspace. */
export const customerNavItems: readonly CustomerNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: customerRoutes.overview,
    icon: LayoutDashboard,
    description: "Your catering at a glance",
  },
  {
    id: "packages",
    label: "Explore Packages",
    href: customerRoutes.packages,
    icon: UtensilsCrossed,
    description: "Discover catering menus",
  },
  {
    id: "bookings",
    label: "My Bookings",
    href: customerRoutes.bookings,
    icon: CalendarCheck,
    description: "Track requests and events",
  },
  {
    id: "payments",
    label: "My Payments",
    href: customerRoutes.payments,
    icon: Wallet,
    description: "Review your payment history",
  },
  {
    id: "profile",
    label: "My Profile",
    href: customerRoutes.profile,
    icon: UserRound,
    description: "Manage your personal details",
  },
] as const

export const customerBrand = {
  name: "CaterPro",
  portalName: "Customer Portal",
  tagline: "Exceptional Catering. Unforgettable Moments.",
  copyright: `© ${new Date().getFullYear()} CaterPro. All rights reserved.`,
} as const

/** Page sizes for customer lists. */
export const CUSTOMER_BOOKING_PAGE_SIZE = 8
export const CUSTOMER_PAYMENT_PAGE_SIZE = 8
export const CUSTOMER_PACKAGE_PAGE_SIZE = 9

/** How many recent bookings the overview endpoint returns. */
export const CUSTOMER_RECENT_BOOKINGS_LIMIT = 5

/** Number of months shown in the customer overview insight panels. */
export const CUSTOMER_INSIGHT_MONTHS = 6

/** Maximum number of bookings pulled for client-side overview aggregation. */
export const CUSTOMER_INSIGHT_BOOKING_LIMIT = 100

/* -------------------------------------------------------------------------- */
/* Booking progress                                                           */
/* -------------------------------------------------------------------------- */

export interface BookingProgressStep {
  status: BookingStatus
  title: string
  description: string
}

/** Happy-path journey of a booking, in the order the backend progresses it. */
export const BOOKING_PROGRESS_STEPS: readonly BookingProgressStep[] = [
  {
    status: "Pending",
    title: "Request submitted",
    description:
      "We’ve sent your request to the catering manager for review.",
  },
  {
    status: "Confirmed",
    title: "Booking confirmed",
    description:
      "The catering manager accepted your request and reserved your date.",
  },
  {
    status: "Preparation",
    title: "Preparation underway",
    description:
      "Menus, staffing and event logistics are being prepared for your occasion.",
  },
  {
    status: "In Progress",
    title: "Event in progress",
    description:
      "Your catering team is on site delivering your event today.",
  },
  {
    status: "Completed",
    title: "Event completed",
    description:
      "Your event has been delivered. Full payment is now available in My Bookings.",
  },
] as const

/** Statuses that end a booking outside the happy path. */
export const TERMINAL_BOOKING_STATUSES: readonly BookingStatus[] = [
  "Rejected",
  "Cancelled",
] as const

/** Human-friendly explanations for the terminal statuses. */
export const TERMINAL_STATUS_COPY: Record<
  "Rejected" | "Cancelled",
  { title: string; description: string }
> = {
  Rejected: {
    title: "Booking request rejected",
    description:
      "The catering manager couldn’t accept this request. You’re welcome to explore other packages or submit a new request.",
  },
  Cancelled: {
    title: "Booking cancelled",
    description:
      "This booking request was cancelled. No payment is due for this booking.",
  },
}

/* -------------------------------------------------------------------------- */
/* Select options                                                             */
/* -------------------------------------------------------------------------- */

export const BOOKING_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "event-date", label: "Event date" },
] as const

export type BookingSort = (typeof BOOKING_SORT_OPTIONS)[number]["value"]

export const PACKAGE_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "name", label: "Name (A–Z)" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const

export type PackageSort = (typeof PACKAGE_SORT_OPTIONS)[number]["value"]

export const PAYMENT_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount-desc", label: "Amount: high to low" },
  { value: "amount-asc", label: "Amount: low to high" },
] as const

export type PaymentSort = (typeof PAYMENT_SORT_OPTIONS)[number]["value"]

export { getBookingStatusTone, getPaymentStatusTone, getTransactionStatusTone }
export {
  BOOKING_STATUS_OPTIONS,
  BOOKING_STATUS_ORDER,
  PAYMENT_STATUS_OPTIONS,
  TRANSACTION_STATUS_OPTIONS,
}

/** Suggestions offered by the booking request form’s event type field. */
export const EVENT_TYPE_SUGGESTIONS = [
  "Wedding Reception",
  "Engagement Ceremony",
  "Mehendi / Holud",
  "Corporate Event",
  "Conference / Seminar",
  "Product Launch",
  "Birthday Party",
  "Anniversary Celebration",
  "Family Gathering",
  "Outdoor / Picnic Event",
] as const
