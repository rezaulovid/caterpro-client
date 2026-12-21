import {
  buildCustomerQueryString,
  customerFetch,
  customerRequest,
} from "@/lib/customer-api"
import type {
  CustomerBooking,
  CustomerBookingInput,
  CustomerBookingListParams,
  CustomerCategory,
  CustomerListEnvelope,
  CustomerNotification,
  CustomerNotificationList,
  CustomerOverview,
  CustomerPackage,
  CustomerPackageListParams,
  CustomerPaymentListParams,
  CustomerProfile,
  CustomerProfileInput,
  CustomerTransaction,
  InitiatePaymentResult,
  Pagination,
} from "@/types/customer"

function qs(params: Record<string, string | number | boolean | undefined | null>) {
  return buildCustomerQueryString(params)
}

function withFallbackPagination<T>(
  envelope: { data: T[]; pagination?: Pagination },
  params: { page?: number; limit?: number }
): CustomerListEnvelope<T> {
  const page = params.page ?? 1
  const limit = params.limit ?? Math.max(envelope.data.length, 1)
  return {
    data: envelope.data,
    pagination:
      envelope.pagination ?? {
        page,
        limit,
        total: envelope.data.length,
        totalPages: envelope.data.length > 0 ? Math.ceil(envelope.data.length / limit) : 0,
      },
  }
}

/* -------------------------------------------------------------------------- */
/* Overview                                                                   */
/* -------------------------------------------------------------------------- */

export function getCustomerOverview(): Promise<CustomerOverview> {
  return customerFetch<CustomerOverview>("/analytics/customer/overview")
}

/* -------------------------------------------------------------------------- */
/* Bookings                                                                   */
/* -------------------------------------------------------------------------- */

export async function listCustomerBookings(
  params: CustomerBookingListParams = {}
): Promise<CustomerListEnvelope<CustomerBooking>> {
  const envelope = await customerRequest<CustomerBooking[]>(
    `/bookings${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getCustomerBooking(id: string): Promise<CustomerBooking> {
  return customerFetch<CustomerBooking>(`/bookings/${encodeURIComponent(id)}`)
}

export function createCustomerBooking(
  input: CustomerBookingInput
): Promise<CustomerBooking> {
  return customerFetch<CustomerBooking>("/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function cancelCustomerBooking(
  id: string,
  reason?: string
): Promise<CustomerBooking> {
  return customerFetch<CustomerBooking>(
    `/bookings/${encodeURIComponent(id)}/cancel`,
    {
      method: "PATCH",
      body: JSON.stringify(reason?.trim() ? { reason: reason.trim() } : {}),
    }
  )
}

/* -------------------------------------------------------------------------- */
/* Packages & categories                                                      */
/* -------------------------------------------------------------------------- */

export async function listCustomerPackages(
  params: CustomerPackageListParams = {}
): Promise<CustomerListEnvelope<CustomerPackage>> {
  const envelope = await customerRequest<CustomerPackage[]>(
    `/packages${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

export function getCustomerPackage(id: string): Promise<CustomerPackage> {
  return customerFetch<CustomerPackage>(`/packages/${encodeURIComponent(id)}`)
}

export function listCustomerCategories(): Promise<CustomerCategory[]> {
  return customerFetch<CustomerCategory[]>("/categories")
}

/* -------------------------------------------------------------------------- */
/* Payments                                                                   */
/* -------------------------------------------------------------------------- */

export async function listCustomerPayments(
  params: CustomerPaymentListParams = {}
): Promise<CustomerListEnvelope<CustomerTransaction>> {
  const envelope = await customerRequest<CustomerTransaction[]>(
    `/payments${qs({ ...params })}`
  )
  return withFallbackPagination(envelope, params)
}

/**
 * Asks the backend to create a verified SSLCommerz session for a Completed,
 * unpaid booking the customer owns. The amount is always computed server-side;
 * the browser only receives the gateway redirect URL.
 */
export function initiateCustomerPayment(
  bookingId: string
): Promise<InitiatePaymentResult> {
  return customerFetch<InitiatePaymentResult>("/payments/initiate", {
    method: "POST",
    body: JSON.stringify({ bookingId }),
  })
}

/* -------------------------------------------------------------------------- */
/* Notifications                                                              */
/* -------------------------------------------------------------------------- */

export async function listCustomerNotifications(
  page = 1,
  limit = 6
): Promise<CustomerNotificationList> {
  const envelope = await customerRequest<CustomerNotification[]>(
    `/notifications${qs({ page, limit })}`
  )
  return {
    data: envelope.data,
    unreadCount: envelope.unreadCount ?? 0,
    pagination: envelope.pagination ?? {
      page,
      limit,
      total: envelope.data.length,
      totalPages: envelope.data.length > 0 ? 1 : 0,
    },
  }
}

export function markCustomerNotificationRead(
  id: string
): Promise<CustomerNotification> {
  return customerFetch<CustomerNotification>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" }
  )
}

export function markAllCustomerNotificationsRead(): Promise<{ modified: number }> {
  return customerFetch<{ modified: number }>("/notifications/read-all", {
    method: "PATCH",
  })
}

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */

export function getCustomerProfile(): Promise<CustomerProfile> {
  return customerFetch<CustomerProfile>("/profile")
}

export function updateCustomerProfile(
  input: CustomerProfileInput
): Promise<CustomerProfile> {
  return customerFetch<CustomerProfile>("/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}
