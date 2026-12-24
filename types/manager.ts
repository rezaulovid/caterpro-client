/**
 * Shared TypeScript contracts for the CaterPro Catering Manager dashboard.
 * They mirror the JSON payloads returned by the Express API for the
 * authenticated manager (see `app/api/manager/[...path]/route.ts`).
 */

import type {
  AdminBooking,
  AdminPackage,
  AdminTransactionSummary,
  AwaitingPaymentSummary,
  BookingListParams,
  ManagerProfile as AdminManagerProfile,
  MonthlyCountPoint,
  MonthlyRevenuePoint,
  PopularPackage,
  ProfileActivityEntry,
  StatusDistributionPoint,
  TransactionStatus,
} from "@/types/admin"

export type ManagerSessionUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: "catering_manager"
}

/* -------------------------------------------------------------------------- */
/* Overview                                                                   */
/* -------------------------------------------------------------------------- */

export interface ManagerOverview {
  totalPackages: number
  availablePackages: number
  unavailablePackages: number
  totalBookingRequests: number
  pendingRequests: number
  confirmedBookings: number
  rejectedBookings: number
  completedEvents: number
  totalRevenueReceived: number
  successfulTransactions: number
  pendingTransactions: number
  transactions: AdminTransactionSummary
  popularPackages: PopularPackage[]
  awaitingPayment: AwaitingPaymentSummary
  monthlyRevenue: MonthlyRevenuePoint[]
  monthlyBookings: MonthlyCountPoint[]
  monthlyCompletedEvents: MonthlyCountPoint[]
  statusDistribution: StatusDistributionPoint[]
  recentBookings: AdminBooking[]
}

/* -------------------------------------------------------------------------- */
/* Packages                                                                   */
/* -------------------------------------------------------------------------- */

export interface ManagerMenuItemInput {
  name: string
  description?: string
  foodCategory: string
  /** Optional `http(s)://` or site-relative image URL. */
  image?: string
}

export interface ManagerPackageInput {
  name: string
  description: string
  categoryId: string
  image: string
  pricePerPerson: number
  minimumGuests: number
  menuItems: ManagerMenuItemInput[]
  additionalInfo?: string
  isVisible?: boolean
}

export type ManagerPackage = AdminPackage

export type ManagerPackageSort =
  | "newest"
  | "name"
  | "price-asc"
  | "price-desc"

export interface ManagerPackageListParams {
  page?: number
  limit?: number
  search?: string
  category?: string
  visibility?: "visible" | "hidden"
  status?: "draft" | "published" | "archived"
  sort?: ManagerPackageSort
}

/* -------------------------------------------------------------------------- */
/* Bookings & events                                                          */
/* -------------------------------------------------------------------------- */

export type EventStage = "upcoming" | "ongoing" | "completed"

export interface ManagerBookingListParams
  extends Omit<BookingListParams, "managerId" | "customerId"> {
  stage?: EventStage
}

export type ManagerAdvanceStatus = "Preparation" | "In Progress" | "Completed"

export interface ManagerEventAction {
  label: string
  shortLabel: string
  description: string
  tone: "default" | "success"
}

/* -------------------------------------------------------------------------- */
/* Payments                                                                   */
/* -------------------------------------------------------------------------- */

export interface ManagerPaymentListParams {
  page?: number
  limit?: number
  search?: string
  status?: TransactionStatus
  bookingId?: string
  dateFrom?: string
  dateTo?: string
  sort?: "newest" | "oldest" | "amount-desc" | "amount-asc"
}

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */

export type ManagerBusinessProfile = NonNullable<AdminManagerProfile>

export interface ManagerProfileData {
  id: string
  name: string
  email: string
  role: "customer" | "manager" | "admin"
  image: string | null
  phone: string | null
  address: string | null
  isActive: boolean
  createdAt: string | null
  updatedAt: string | null
  lastLoginAt: string | null
  recentActivity: ProfileActivityEntry[]
  managerProfile: ManagerBusinessProfile | null
}

export interface ManagerProfileInput {
  name?: string
  image?: string
  phone?: string
  address?: string
  businessName?: string
  businessDescription?: string
  contactNumber?: string
  businessAddress?: string
  businessImage?: string
}
