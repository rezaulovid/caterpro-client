import {
  adminFetch,
  adminRequest,
  buildQueryString,
  type QueryValue,
} from "@/lib/admin-api"
import type {
  AdminAnalytics,
  AdminBooking,
  BookingIssueStatus,
  BookingIssueType,
  AdminCategory,
  AdminManager,
  AdminManagerDetail,
  AdminNotification,
  AdminOverview,
  AdminPackage,
  AdminProfile,
  AdminProfileInput,
  AdminRole,
  AdminTransaction,
  AdminTransactionSummary,
  AdminUser,
  BookingListParams,
  CategoryInput,
  DeletePackageResult,
  ManagerApprovalStatus,
  ManagerListParams,
  NotificationListResponse,
  PackageListParams,
  PackageStatus,
  PackageUpdateInput,
  Pagination,
  TransactionListParams,
  UserListParams,
} from "@/types/admin"

function qs(params: Record<string, QueryValue>): string {
  return buildQueryString(params)
}

function withFallbackPagination<T>(
  envelope: { data: T[]; pagination?: Pagination },
  params: { page?: number; limit?: number }
): { data: T[]; pagination: Pagination } {
  return {
    data: envelope.data,
    pagination:
      envelope.pagination ?? {
        page: params.page ?? 1,
        limit: params.limit ?? envelope.data.length,
        total: envelope.data.length,
        totalPages: 1,
      },
  }
}

/* -------------------------------------------------------------------------- */
/* Dashboard                                                                  */
/* -------------------------------------------------------------------------- */

export function getAdminOverview(months = 12): Promise<AdminOverview> {
  return adminFetch<AdminOverview>(`/overview${qs({ months })}`)
}

export function getAdminAnalytics(months = 12): Promise<AdminAnalytics> {
  return adminFetch<AdminAnalytics>(`/analytics${qs({ months })}`)
}

/* -------------------------------------------------------------------------- */
/* Users & managers                                                           */
/* -------------------------------------------------------------------------- */

export async function listUsers(params: UserListParams = {}): Promise<{
  data: AdminUser[]
  pagination: Pagination
}> {
  const envelope = await adminRequest<AdminUser[]>(
    `/customers${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getUser(id: string): Promise<AdminUser> {
  return adminFetch<AdminUser>(`/customers/${encodeURIComponent(id)}`)
}

export function changeUserRole(id: string, role: AdminRole): Promise<AdminUser> {
  return adminFetch<AdminUser>(`/customers/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  })
}

export function setUserActive(
  id: string,
  isActive: boolean
): Promise<AdminUser> {
  return adminFetch<AdminUser>(
    `/customers/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }
  )
}

export async function listManagers(
  params: ManagerListParams = {}
): Promise<{ data: AdminManager[]; pagination: Pagination }> {
  const envelope = await adminRequest<AdminManager[]>(
    `/managers${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getManagerDetail(id: string): Promise<AdminManagerDetail> {
  return adminFetch<AdminManagerDetail>(
    `/managers/${encodeURIComponent(id)}`
  )
}

export function setManagerApproval(
  id: string,
  status: ManagerApprovalStatus
): Promise<AdminManager> {
  return adminFetch<AdminManager>(
    `/managers/${encodeURIComponent(id)}/approval`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  )
}

export function setManagerActive(
  id: string,
  isActive: boolean
): Promise<AdminUser> {
  return adminFetch<AdminUser>(`/managers/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  })
}

/* -------------------------------------------------------------------------- */
/* Categories                                                                 */
/* -------------------------------------------------------------------------- */

export function listCategories(): Promise<AdminCategory[]> {
  return adminFetch<AdminCategory[]>("/categories")
}

export function createCategory(input: CategoryInput): Promise<AdminCategory> {
  return adminFetch<AdminCategory>("/categories", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function updateCategory(
  id: string,
  input: Partial<CategoryInput>
): Promise<AdminCategory> {
  return adminFetch<AdminCategory>(`/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export function deleteCategory(id: string): Promise<{ id: string }> {
  return adminFetch<{ id: string }>(`/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

/* -------------------------------------------------------------------------- */
/* Packages                                                                   */
/* -------------------------------------------------------------------------- */

export async function listPackages(
  params: PackageListParams = {}
): Promise<{ data: AdminPackage[]; pagination: Pagination }> {
  const envelope = await adminRequest<AdminPackage[]>(
    `/packages${qs({ ...params, includeHidden: true })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getPackageDetail(id: string): Promise<AdminPackage> {
  return adminFetch<AdminPackage>(`/packages/${encodeURIComponent(id)}`)
}

export function updatePackage(
  id: string,
  input: PackageUpdateInput
): Promise<AdminPackage> {
  return adminFetch<AdminPackage>(`/packages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export function setPackageVisibility(
  id: string,
  isVisible: boolean,
  status?: PackageStatus
): Promise<AdminPackage> {
  return adminFetch<AdminPackage>(
    `/packages/${encodeURIComponent(id)}/visibility`,
    {
      method: "PATCH",
      body: JSON.stringify({ isVisible, ...(status ? { status } : {}) }),
    }
  )
}

export function deletePackage(id: string): Promise<DeletePackageResult> {
  return adminFetch<DeletePackageResult>(
    `/packages/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  )
}

/* -------------------------------------------------------------------------- */
/* Bookings                                                                   */
/* -------------------------------------------------------------------------- */

export async function listBookings(
  params: BookingListParams = {}
): Promise<{ data: AdminBooking[]; pagination: Pagination }> {
  const envelope = await adminRequest<AdminBooking[]>(
    `/bookings${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getBookingDetail(id: string): Promise<AdminBooking> {
  return adminFetch<AdminBooking>(`/bookings/${encodeURIComponent(id)}`)
}

export function createBookingIssue(
  id: string,
  input: { type: BookingIssueType; description: string }
): Promise<AdminBooking> {
  return adminFetch<AdminBooking>(
    `/bookings/${encodeURIComponent(id)}/issues`,
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  )
}

export function updateBookingIssue(
  id: string,
  issueId: string,
  input: { status: BookingIssueStatus; resolutionNote?: string }
): Promise<AdminBooking> {
  return adminFetch<AdminBooking>(
    `/bookings/${encodeURIComponent(id)}/issues/${encodeURIComponent(issueId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  )
}

/* -------------------------------------------------------------------------- */
/* Transactions                                                               */
/* -------------------------------------------------------------------------- */

export async function listTransactions(
  params: TransactionListParams = {}
): Promise<{ data: AdminTransaction[]; pagination: Pagination }> {
  const envelope = await adminRequest<AdminTransaction[]>(
    `/transactions${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getTransactionSummary(): Promise<AdminTransactionSummary> {
  return adminFetch<AdminTransactionSummary>("/transactions/summary")
}

export function getTransactionDetail(id: string): Promise<AdminTransaction> {
  return adminFetch<AdminTransaction>(
    `/transactions/${encodeURIComponent(id)}`
  )
}

/* -------------------------------------------------------------------------- */
/* Notifications                                                              */
/* -------------------------------------------------------------------------- */

export async function listAdminNotifications(
  page = 1,
  limit = 6
): Promise<NotificationListResponse> {
  const envelope = await adminRequest<AdminNotification[]>(
    `/notifications${qs({ page, limit })}`
  )
  return {
    data: envelope.data,
    unreadCount: envelope.unreadCount ?? 0,
    pagination: envelope.pagination ?? {
      page,
      limit,
      total: envelope.data.length,
      totalPages: 1,
    },
  }
}

export function markNotificationRead(id: string): Promise<AdminNotification> {
  return adminFetch<AdminNotification>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" }
  )
}

export function markAllNotificationsRead(): Promise<{ modified: number }> {
  return adminFetch<{ modified: number }>("/notifications/read-all", {
    method: "PATCH",
  })
}

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */

export function getAdminProfile(): Promise<AdminProfile> {
  return adminFetch<AdminProfile>("/profile")
}

export function updateAdminProfile(
  input: AdminProfileInput
): Promise<AdminProfile> {
  return adminFetch<AdminProfile>("/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}
