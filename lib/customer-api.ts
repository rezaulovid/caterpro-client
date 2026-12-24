import type { Pagination } from "@/types/customer"
import { redirectExpiredSession } from "@/lib/session-expiry"

/**
 * Browser-side customer API client. Every request goes through the same-origin
 * Next.js proxy at `/api/customer/*`, which verifies the signed-in customer's
 * session and forwards a short-lived server-minted JWT to the Express API. No
 * token or backend origin is ever exposed to browser code, and the Express API
 * independently enforces authentication, the customer role and record
 * ownership on every request.
 */

export class CustomerApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(
    message: string,
    status: number,
    code = "REQUEST_FAILED",
    details?: unknown
  ) {
    super(message)
    this.name = "CustomerApiError"
    this.status = status
    this.code = code
    this.details = details
  }
}

export interface CustomerEnvelope<T> {
  data: T
  pagination?: Pagination
  unreadCount?: number
  packageIds?: string[]
}

export type CustomerQueryValue = string | number | boolean | undefined | null

/** Serialises defined, non-empty query params into `?a=1&b=2`. */
export function buildCustomerQueryString(
  params: Record<string, CustomerQueryValue>
): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ""
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function defaultMessage(status: number): string {
  if (status === 401) return "Your session has expired. Please sign in again."
  if (status === 403) return "You do not have permission to perform this action."
  if (status === 404) return "The requested record was not found."
  if (status === 409) return "That action conflicts with the current state of this record."
  if (status === 422) return "Please review the form and try again."
  if (status === 429) return "Too many requests. Please wait a moment and try again."
  if (status >= 500) return "The CaterPro service is unavailable right now. Please try again."
  return "The request could not be completed."
}

/** Performs a customer API request and returns the full response envelope. */
export async function customerRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<CustomerEnvelope<T>> {
  const normalized = path.startsWith("/") ? path : `/${path}`
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(`/api/customer${normalized}`, {
      ...init,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error
    throw new CustomerApiError(
      "Unable to reach the CaterPro service. Check your connection and try again.",
      0,
      "NETWORK_ERROR"
    )
  }

  const contentType = response.headers.get("content-type") ?? ""
  const payload: unknown = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null

  if (!response.ok) {
    if (response.status === 401) redirectExpiredSession()
    const errorBody =
      isRecord(payload) && isRecord(payload.error) ? payload.error : null
    const message =
      typeof errorBody?.message === "string" && errorBody.message.trim()
        ? errorBody.message
        : defaultMessage(response.status)
    const code =
      typeof errorBody?.code === "string" ? errorBody.code : "REQUEST_FAILED"
    throw new CustomerApiError(message, response.status, code, errorBody?.details)
  }

  if (!isRecord(payload) || payload.success !== true) {
    throw new CustomerApiError(
      "The CaterPro service returned an unexpected response.",
      502,
      "INVALID_RESPONSE"
    )
  }

  return payload as unknown as CustomerEnvelope<T>
}

/** Performs a customer API request and returns only the `data` payload. */
export async function customerFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const envelope = await customerRequest<T>(path, init)
  return envelope.data
}

/** Downloads a binary file (such as a booking confirmation PDF) through the proxy. */
export async function customerDownloadFile(
  path: string
): Promise<{ blob: Blob; filename: string }> {
  const normalized = path.startsWith("/") ? path : `/${path}`
  let response: Response
  try {
    response = await fetch(`/api/customer${normalized}`, {
      credentials: "same-origin",
      cache: "no-store",
    })
  } catch {
    throw new CustomerApiError(
      "Unable to reach the CaterPro service. Check your connection and try again.",
      0,
      "NETWORK_ERROR"
    )
  }

  if (!response.ok) {
    if (response.status === 401) redirectExpiredSession()
    const payload: unknown = await response.json().catch(() => null)
    const errorBody =
      isRecord(payload) && isRecord(payload.error) ? payload.error : null
    const message =
      typeof errorBody?.message === "string" && errorBody.message.trim()
        ? errorBody.message
        : defaultMessage(response.status)
    const code =
      typeof errorBody?.code === "string" ? errorBody.code : "REQUEST_FAILED"
    throw new CustomerApiError(message, response.status, code, errorBody?.details)
  }

  const disposition = response.headers.get("content-disposition") ?? ""
  const match = /filename="?([^";]+)"?/i.exec(disposition)
  const filename = match?.[1]?.trim() || "CaterPro-Booking.pdf"
  return { blob: await response.blob(), filename }
}

export function getCustomerErrorMessage(error: unknown): string {
  if (error instanceof CustomerApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return "Something went wrong. Please try again."
}
