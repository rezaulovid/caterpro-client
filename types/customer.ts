/**
 * TypeScript contracts for the CaterPro Customer Dashboard. These mirror the
 * JSON payloads returned by the Express endpoints that are forwarded through
 * the same-origin `/api/customer/*` proxy.
 */

import type {
  AdminMenuItem,
  BookingPaymentSummary,
  BookingStatus,
  BookingStatusEntry,
  PackageStatus,
  PaymentStatus,
  Pagination,
  StatusDistributionPoint,
  TransactionStatus,
} from "@/types/admin"

export type {
  BookingPaymentSummary,
  BookingStatus,
  BookingStatusEntry,
  PackageStatus,
  PaymentStatus,
  Pagination,
  StatusDistributionPoint,
  TransactionStatus,
}

/** The signed-in customer resolved on the server and shared with client views. */
export interface CustomerSessionUser {
  id: string
  name: string
  email: string
  image: string | null
  role: "customer"
}

/**
 * Top-level list response returned by customer list endpoints:
 * `{ success, data: T[], pagination }`. Used with
 * `useCustomerQuery(..., { raw: true })`.
 */
export interface CustomerListEnvelope<T> {
  data: T[]
  pagination?: Pagination
}

/* -------------------------------------------------------------------------- */
/* Bookings                                                                   */
/* -------------------------------------------------------------------------- */

export interface CustomerBookingPackage {
  id: string
  name: string
  description: string
  image: string
  category: string
  categorySlug: string
  pricePerPerson: number
  minimumGuests: number
  menuItems: AdminMenuItem[]
}

export interface CustomerBooking {
  id: string
  bookingNumber: string
  customer: { id: string; name: string; email: string }
  manager: { id: string; name: string }
  package: CustomerBookingPackage
  eventType: string
  eventDate: string
  location: string
  guestCount: number
  specialInstructions: string
  totalAmount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  rejectionReason: string | null
  statusHistory: BookingStatusEntry[]
  allowedActions: {
    canCancel: boolean
    canPay: boolean
    canDecide: boolean
    canUpdateStatus: boolean
    nextEventStatus: BookingStatus | null
  }
  payment?: BookingPaymentSummary | null
  createdAt: string
  updatedAt: string
}

export interface CustomerBookingInput {
  packageId: string
  eventType: string
  eventDate: string
  location: string
  guestCount: number
  specialInstructions?: string
}

export interface CustomerBookingListParams {
  page?: number
  limit?: number
  status?: BookingStatus
  paymentStatus?: PaymentStatus
  search?: string
  sort?: "newest" | "oldest" | "event-date"
  awaitingPayment?: boolean
}

/* -------------------------------------------------------------------------- */
/* Overview                                                                   */
/* -------------------------------------------------------------------------- */

export interface CustomerOverview {
  totalBookings: number
  pendingRequests: number
  confirmedBookings: number
  completedEvents: number
  totalAmountPaid: number
  recentBookings: CustomerBooking[]
}

/* -------------------------------------------------------------------------- */
/* Packages & categories                                                      */
/* -------------------------------------------------------------------------- */

export interface CustomerPackageManager {
  id: string
  name: string
  email?: string
  phone?: string
  avatar?: string | null
}

export interface CustomerPackage {
  id: string
  name: string
  description: string
  category: string
  categorySlug: string
  categoryId: string
  image: string
  imageAlt: string
  gallery: string[]
  pricePerPerson: number
  minimumGuests: number
  menuItems: AdminMenuItem[]
  additionalInfo: string
  featured: boolean
  isVisible: boolean
  status: PackageStatus
  manager: CustomerPackageManager | null
  createdAt: string
  updatedAt: string
}

export interface CustomerPackageListParams {
  page?: number
  limit?: number
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sort?: "price-asc" | "price-desc" | "newest" | "name"
  featured?: boolean
}

export interface CustomerCategory {
  id: string
  name: string
  slug: string
  description: string
  image: string | null
  icon: string | null
  isActive: boolean
  packageCount?: number
  createdAt: string | null
  updatedAt: string | null
}

/* -------------------------------------------------------------------------- */
/* Payments                                                                   */
/* -------------------------------------------------------------------------- */

export interface CustomerTransaction {
  id: string
  transactionId: string
  bookingId: string
  bookingNumber: string
  /** Booked package name resolved by the backend (null if unavailable). */
  packageName: string | null
  customer: { id: string; name: string }
  manager: { id: string; name: string }
  amount: number
  currency: string
  paymentMethod: string
  status: TransactionStatus
  failureReason: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export interface InitiatePaymentResult {
  transactionId: string
  gatewayUrl: string
  amount: number
  currency: string
}

export interface CustomerPaymentListParams {
  page?: number
  limit?: number
  status?: TransactionStatus
  bookingId?: string
  search?: string
  sort?: "newest" | "oldest" | "amount-desc" | "amount-asc"
}

/* -------------------------------------------------------------------------- */
/* Notifications & profile                                                    */
/* -------------------------------------------------------------------------- */

export interface CustomerNotification {
  id: string
  type: string
  title: string
  message: string
  bookingId: string | null
  isRead: boolean
  createdAt: string
}

export interface CustomerNotificationList {
  data: CustomerNotification[]
  unreadCount: number
  pagination: Pagination
}

export interface CustomerProfileActivityEntry {
  id: string
  action: string
  /** Profile fields changed by this update (e.g. `name`, `image`). */
  fields: string[]
  createdAt: string | null
}

export interface CustomerProfile {
  id: string
  name: string
  email: string
  role: "customer"
  image: string | null
  phone: string | null
  address: string | null
  isActive: boolean
  createdAt: string | null
  updatedAt: string | null
  lastLoginAt: string | null
  recentActivity: CustomerProfileActivityEntry[]
  managerProfile: null
}

export interface CustomerProfileInput {
  name?: string
  image?: string
  phone?: string
  address?: string
}
