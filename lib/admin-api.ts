import type { Pagination } from "@/types/admin"
import { redirectExpiredSession } from "@/lib/session-expiry"

/**
 * Browser-side admin API client. Every request goes through the same-origin
 * Next.js proxy at `/api/admin/*`, which verifies the admin session and
 * forwards a short-lived server-minted JWT to the Express API. No token or
 * backend origin is ever exposed to browser code.
 */

export class AdminApiError extends Error {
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
    this.name = "AdminApiError"
    this.status = status
    this.code = code
    this.details = details
  }
}

export interface AdminEnvelope<T> {
  data: T
  pagination?: Pagination
  unreadCount?: number
}

export type QueryValue = string | number | boolean | undefined | null

/** Serialises defined, non-empty query params into `?a=1&b=2`. */
export function buildQueryString(params: Record<string, QueryValue>): string {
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
  if (status === 409) return "That action conflicts with existing records."
  if (status === 422) return "Please review the form and try again."
  if (status === 429) return "Too many requests. Please wait a moment and try again."
  if (status >= 500) return "The admin service is unavailable right now. Please try again."
  return "The request could not be completed."
}

/** Performs an admin request and returns the full response envelope. */
export async function adminRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<AdminEnvelope<T>> {
  const normalized = path.startsWith("/") ? path : `/${path}`
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(`/api/admin${normalized}`, {
      ...init,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error
    throw new AdminApiError(
      "Unable to reach the admin service. Check your connection and try again.",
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
    throw new AdminApiError(message, response.status, code, errorBody?.details)
  }

  if (!isRecord(payload) || payload.success !== true) {
    throw new AdminApiError(
      "The admin service returned an unexpected response.",
      502,
      "INVALID_RESPONSE"
    )
  }

  return payload as unknown as AdminEnvelope<T>
}

/** Performs an admin request and returns only the `data` payload. */
export async function adminFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const envelope = await adminRequest<T>(path, init)
  return envelope.data
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AdminApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return "Something went wrong. Please try again."
}
