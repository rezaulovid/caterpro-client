/**
 * Shared TypeScript contracts for the CaterPro Admin Dashboard. These mirror
 * the JSON payloads returned by the Express `/api/admin/*` endpoints.
 */

export type AdminRole = "customer" | "manager" | "admin"

export type ManagerApprovalStatus = "pending" | "approved" | "rejected"

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled"

export type PaymentStatus = "Unpaid" | "Pending" | "Paid" | "Failed" | "Refunded"

export type TransactionStatus = "Pending" | "Paid" | "Failed" | "Refunded"

export type PackageStatus = "draft" | "published" | "archived"

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

/**
 * Top-level list response returned by the admin list endpoints:
 * `{ success, data: T[], pagination }`. Used with `useAdminQuery(..., { raw: true })`.
 */
export interface AdminListEnvelope<T> {
  data: T[]
  pagination?: Pagination
}

export interface AdminSessionUser {
  id: string
  name: string
  email: string
  image: string | null
  role: "admin"
}

/* -------------------------------------------------------------------------- */
/* Users & managers                                                           */
/* -------------------------------------------------------------------------- */

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminRole
  image: string | null
  phone: string | null
  address: string | null
  isActive: boolean
  createdAt: string | null
  updatedAt: string | null
}

export interface ManagerStats {
  totalPackages: number
  totalBookings: number
  completedEvents: number
  awaitingPayment: number
  revenue: number
}

export interface ManagerProfile {
  businessName: string
  description: string
  contactNumber: string | null
  address: string | null
  image: string | null
}

export interface AdminManager extends AdminUser {
  approvalStatus: ManagerApprovalStatus
  managerProfile: ManagerProfile | null
  stats: ManagerStats
}

export interface AdminManagerDetail extends AdminManager {
  packages: AdminPackage[]
  bookings: AdminBooking[]
}

/* -------------------------------------------------------------------------- */
/* Categories & packages                                                      */
/* -------------------------------------------------------------------------- */

export interface AdminCategory {
  id: string
  name: string
  slug: string
  description: string
  image: string | null
  icon: string | null
  isActive: boolean
  packageCount?: number
  totalPackageCount?: number
  createdAt: string | null
  updatedAt: string | null
}

export interface AdminMenuItem {
  id: string
  name: string
  description: string
  foodCategory: string
  image?: string | null
}

export interface AdminPackageManager {
  id: string
  name: string
  email?: string
  phone?: string
  avatar?: string | null
}

export interface AdminPackage {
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
  manager: AdminPackageManager | null
  createdAt: string
  updatedAt: string
}

export interface PackageUpdateInput {
  name?: string
  description?: string
  categoryId?: string
  image?: string
  gallery?: string[]
  pricePerPerson?: number
  minimumGuests?: number
  menuItems?: Array<{
    name: string
    description?: string
    foodCategory: string
    image?: string
  }>
  additionalInfo?: string
  isVisible?: boolean
  featured?: boolean
  status?: PackageStatus
}

export interface DeletePackageResult {
  id: string
  archived: boolean
  deleted: boolean
  message: string
}

export interface CategoryInput {
  name: string
  slug?: string
  description: string
  image?: string
  icon?: string
  isActive?: boolean
}

/* -------------------------------------------------------------------------- */
/* Bookings & transactions                                                    */
/* -------------------------------------------------------------------------- */

export interface BookingStatusEntry {
  status: BookingStatus
  changedAt: string
  changedBy: string
  note?: string
}

export type BookingIssueType =
  | "customer_complaint"
  | "manager_complaint"
  | "fraud"
  | "payment"
  | "other"

export type BookingIssueStatus =
  | "open"
  | "investigating"
  | "resolved"
  | "dismissed"

export interface BookingIssue {
  id: string
  type: BookingIssueType
  description: string
  status: BookingIssueStatus
  reportedBy: string
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
  resolutionNote: string | null
}

export interface BookingPaymentSummary {
  transactionId: string
  amount: number
  currency: string
  paymentMethod: string
  status: TransactionStatus
  createdAt: string
  paidAt?: string | null
}

export interface AdminBooking {
  id: string
  bookingNumber: string
  customer: { id: string; name: string; email: string }
  manager: { id: string; name: string }
  package: {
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
  issues?: BookingIssue[]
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

export interface AdminTransaction {
  id: string
  transactionId: string
  bookingId: string
  bookingNumber: string
  /** Resolved from the booked package snapshot by the API. */
  packageName?: string | null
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

export interface AdminTransactionDetail extends AdminTransaction {
  customer: { id: string; name: string; email: string | null }
  booking: {
    id: string
    eventType: string
    eventDate: string
    location: string
    guestCount: number
    totalAmount: number
    status: BookingStatus
    paymentStatus: PaymentStatus
  } | null
  package: {
    packageId: string
    name: string
    description: string
    image: string
    categoryName: string
    categorySlug: string
    pricePerPerson: number
    minimumGuests: number
  } | null
  gatewayVerification: {
    result: "Verified" | "Pending" | "Not verified"
    validationId: string | null
    transactionReference: string | null
    status: string | null
    verifiedAt: string | null
  }
}

export interface StatusAmountSummary {
  count: number
  amount: number
}

export interface AdminTransactionSummary {
  totalTransactions: number
  revenueReceived: number
  successfulTransactions: number
  successful: StatusAmountSummary
  pending: StatusAmountSummary
  failed: StatusAmountSummary
  refunded: StatusAmountSummary
  awaitingPayment: { count: number; amount: number }
}

/* -------------------------------------------------------------------------- */
/* Notifications & profile                                                    */
/* -------------------------------------------------------------------------- */

export interface AdminNotification {
  id: string
  type: string
  title: string
  message: string
  bookingId: string | null
  isRead: boolean
  createdAt: string
}

export interface NotificationListResponse {
  data: AdminNotification[]
  unreadCount: number
  pagination: Pagination
}

export interface ProfileActivityEntry {
  id: string
  action: string
  /** Profile fields changed by this update (e.g. `name`, `image`). */
  fields: string[]
  createdAt: string | null
}

export interface AdminProfile {
  id: string
  name: string
  email: string
  role: AdminRole
  image: string | null
  phone: string | null
  address: string | null
  isActive: boolean
  createdAt: string | null
  updatedAt: string | null
  lastLoginAt: string | null
  recentActivity: ProfileActivityEntry[]
  managerProfile: ManagerProfile | null
}

export interface AdminProfileInput {
  name?: string
  image?: string
  phone?: string
  address?: string
}

/* -------------------------------------------------------------------------- */
/* Analytics                                                                  */
/* -------------------------------------------------------------------------- */

export interface AwaitingPaymentSummary {
  count: number
  amount: number
}

export interface MonthlyRevenuePoint {
  month: string
  revenue: number
  transactions: number
}

export interface RevenueComparisonPoint {
  month: string
  current: number
  previous: number
}

export interface StatusDistributionPoint {
  status: string
  count: number
}

export interface PopularPackage {
  packageId: string
  name: string
  image: string | null
  category: string
  bookings: number
  revenue: number
}

export interface ManagerBookingsStat {
  managerId: string
  managerName: string
  totalBookings: number
  confirmedBookings: number
  completedEvents: number
  revenue: number
}

export interface MonthlyCountPoint {
  month: string
  count: number
}

export interface MetricTrend {
  current: number
  previous: number
  changePercent: number | null
}

export interface MetricTrends {
  customers: MetricTrend
  managers: MetricTrend
  packages: MetricTrend
  bookings: MetricTrend
  completedEvents: MetricTrend
  revenue: MetricTrend
}

export interface MetricSparklines {
  customers: number[]
  managers: number[]
  packages: number[]
  bookings: number[]
  completedEvents: number[]
  revenue: number[]
}

export interface AdminOverview {
  totalCustomers: number
  totalManagers: number
  totalAdmins: number
  totalPackages: number
  totalBookings: number
  completedEvents: number
  totalRevenueReceived: number
  successfulTransactions: number
  awaitingPayment: AwaitingPaymentSummary
  pendingApprovals: number
  currentPeriodRevenue: number
  previousPeriodRevenue: number
  transactions: AdminTransactionSummary
  monthlyRevenue: MonthlyRevenuePoint[]
  revenueComparison: RevenueComparisonPoint[]
  statusDistribution: StatusDistributionPoint[]
  popularPackages: PopularPackage[]
  bookingsPerManager: ManagerBookingsStat[]
  recentBookings: AdminBooking[]
  recentManagers: AdminManager[]
  monthlyBookings: MonthlyCountPoint[]
  trends: MetricTrends
  sparklines: MetricSparklines
}

export interface AdminAnalytics {
  months: number
  generatedAt: string
  totalCustomers: number
  totalManagers: number
  totalAdmins: number
  totalPackages: number
  totalBookings: number
  completedEvents: number
  totalRevenueReceived: number
  successfulTransactions: number
  pendingTransactions: number
  failedTransactions: number
  refundedTransactions: number
  transactions: AdminTransactionSummary
  awaitingPayment: AwaitingPaymentSummary
  awaitingPaymentBookings: AdminBooking[]
  currentPeriodRevenue: number
  previousPeriodRevenue: number
  monthlyRevenue: MonthlyRevenuePoint[]
  revenueComparison: RevenueComparisonPoint[]
  statusDistribution: StatusDistributionPoint[]
  popularPackages: PopularPackage[]
  bookingsPerManager: ManagerBookingsStat[]
  monthlyBookings: MonthlyCountPoint[]
  monthlyNewCustomers: MonthlyCountPoint[]
  monthlyNewManagers: MonthlyCountPoint[]
  monthlyNewPackages: MonthlyCountPoint[]
  monthlyCompletedEvents: MonthlyCountPoint[]
  trends: MetricTrends
  sparklines: MetricSparklines
}

/* -------------------------------------------------------------------------- */
/* Query params                                                               */
/* -------------------------------------------------------------------------- */

export interface AdminListParams {
  page?: number
  limit?: number
  search?: string
}

export interface ManagerListParams extends AdminListParams {
  isActive?: boolean
  approvalStatus?: ManagerApprovalStatus
}

export interface UserListParams extends AdminListParams {
  role?: AdminRole
  isActive?: boolean
}

export interface PackageListParams extends AdminListParams {
  category?: string
  managerId?: string
  visibility?: "visible" | "hidden"
  status?: PackageStatus
  featured?: boolean
  sort?: "price-asc" | "price-desc" | "newest" | "name"
}

export interface BookingListParams extends AdminListParams {
  status?: BookingStatus
  paymentStatus?: PaymentStatus
  managerId?: string
  customerId?: string
  eventDateFrom?: string
  eventDateTo?: string
  sort?: "newest" | "oldest" | "event-date"
  awaitingPayment?: boolean
}

export interface TransactionListParams extends AdminListParams {
  status?: TransactionStatus
  managerId?: string
  bookingId?: string
  paymentMethod?: string
  dateFrom?: string
  dateTo?: string
  sort?: "newest" | "oldest" | "amount-desc" | "amount-asc"
}
