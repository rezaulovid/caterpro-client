import {
  buildQueryString,
  managerFetch,
  managerRequest,
  type QueryValue,
} from "@/lib/manager-api"
import type {
  AdminBooking,
  AdminCategory,
  AdminNotification,
  AdminPackage,
  AdminTransaction,
  DeletePackageResult,
  NotificationListResponse,
  Pagination,
} from "@/types/admin"
import type {
  ManagerAdvanceStatus,
  ManagerBookingListParams,
  ManagerOverview,
  ManagerPackageInput,
  ManagerPackageListParams,
  ManagerPaymentListParams,
  ManagerProfileData,
  ManagerProfileInput,
} from "@/types/manager"

function qs(params: Record<string, QueryValue>): string {
  return buildQueryString(params)
}

function withFallbackPagination<T>(
  envelope: { data: T[]; pagination?: Pagination },
  params: { page?: number; limit?: number }
): { data: T[]; pagination: Pagination } {
  return {
    data: envelope.data,
    pagination: envelope.pagination ?? {
      page: params.page ?? 1,
      limit: params.limit ?? envelope.data.length,
      total: envelope.data.length,
      totalPages: 1,
    },
  }
}

/* -------------------------------------------------------------------------- */
/* Overview                                                                   */
/* -------------------------------------------------------------------------- */

/** Manager-scoped KPIs, charts and recent booking requests. */
export function getManagerOverview(): Promise<ManagerOverview> {
  return managerFetch<ManagerOverview>("/analytics/manager/overview")
}

/* -------------------------------------------------------------------------- */
/* Packages                                                                   */
/* -------------------------------------------------------------------------- */

/** The authenticated manager's own packages, including hidden and archived. */
export async function listManagerPackages(
  params: ManagerPackageListParams = {}
): Promise<{ data: AdminPackage[]; pagination: Pagination }> {
  const envelope = await managerRequest<AdminPackage[]>(
    `/manager/packages${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getManagerPackageDetail(id: string): Promise<AdminPackage> {
  return managerFetch<AdminPackage>(`/packages/${encodeURIComponent(id)}`)
}

export function createManagerPackage(
  input: ManagerPackageInput
): Promise<AdminPackage> {
  return managerFetch<AdminPackage>("/packages", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function updateManagerPackage(
  id: string,
  input: ManagerPackageInput
): Promise<AdminPackage> {
  return managerFetch<AdminPackage>(`/packages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export function deleteManagerPackage(id: string): Promise<DeletePackageResult> {
  return managerFetch<DeletePackageResult>(
    `/packages/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  )
}

export function listManagerCategories(): Promise<AdminCategory[]> {
  return managerFetch<AdminCategory[]>("/categories")
}

/* -------------------------------------------------------------------------- */
/* Bookings & events                                                          */
/* -------------------------------------------------------------------------- */

export async function listManagerBookings(
  params: ManagerBookingListParams = {}
): Promise<{ data: AdminBooking[]; pagination: Pagination }> {
  const envelope = await managerRequest<AdminBooking[]>(
    `/bookings${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getManagerBookingDetail(id: string): Promise<AdminBooking> {
  return managerFetch<AdminBooking>(`/bookings/${encodeURIComponent(id)}`)
}

/** Accept or reject a Pending booking request. Rejections require a reason. */
export function decideManagerBooking(
  id: string,
  action: "accept" | "reject",
  reason?: string
): Promise<AdminBooking> {
  return managerFetch<AdminBooking>(
    `/bookings/${encodeURIComponent(id)}/decision`,
    {
      method: "PATCH",
      body: JSON.stringify({
        action,
        ...(action === "reject" ? { reason: reason?.trim() } : {}),
      }),
    }
  )
}

/** Advance an event exactly one step: Preparation → In Progress → Completed. */
export function updateManagerBookingStatus(
  id: string,
  status: ManagerAdvanceStatus
): Promise<AdminBooking> {
  return managerFetch<AdminBooking>(
    `/bookings/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  )
}

/* -------------------------------------------------------------------------- */
/* Payments                                                                   */
/* -------------------------------------------------------------------------- */

/** Manager-scoped transactions. Read-only: managers cannot alter status. */
export async function listManagerPayments(
  params: ManagerPaymentListParams = {}
): Promise<{ data: AdminTransaction[]; pagination: Pagination }> {
  const envelope = await managerRequest<AdminTransaction[]>(
    `/payments${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getManagerPaymentDetail(id: string): Promise<AdminTransaction> {
  return managerFetch<AdminTransaction>(`/payments/${encodeURIComponent(id)}`)
}

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */

export function getManagerProfile(): Promise<ManagerProfileData> {
  return managerFetch<ManagerProfileData>("/profile")
}

export function updateManagerProfile(
  input: ManagerProfileInput
): Promise<ManagerProfileData> {
  return managerFetch<ManagerProfileData>("/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

/* -------------------------------------------------------------------------- */
/* Notifications                                                              */
/* -------------------------------------------------------------------------- */

export async function listManagerNotifications(
  page = 1,
  limit = 6
): Promise<NotificationListResponse> {
  const envelope = await managerRequest<AdminNotification[]>(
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

export function markManagerNotificationRead(
  id: string
): Promise<AdminNotification> {
  return managerFetch<AdminNotification>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" }
  )
}

export function markAllManagerNotificationsRead(): Promise<{
  modified: number
}> {
  return managerFetch<{ modified: number }>("/notifications/read-all", {
    method: "PATCH",
  })
}
