import { buildQueryString, type QueryValue } from "@/lib/admin-api"
import { redirectExpiredSession } from "@/lib/session-expiry"
import type { Pagination } from "@/types/admin"

/**
 * Browser-side client for the Catering Manager dashboard. Requests go through
 * the same-origin `/api/manager/*` proxy, which verifies the manager session
 * and forwards a short-lived server-minted JWT to the Express API. No token or
 * backend origin is exposed to browser code.
 */

export { buildQueryString }
export type { QueryValue }

export class ManagerApiError extends Error {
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
    this.name = "ManagerApiError"
    this.status = status
    this.code = code
    this.details = details
  }
}

export interface ManagerEnvelope<T> {
  data: T
  pagination?: Pagination
  unreadCount?: number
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
  if (status >= 500) {
    return "The manager service is unavailable right now. Please try again."
  }
  return "The request could not be completed."
}

/** Performs a manager request and returns the full response envelope. */
export async function managerRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<ManagerEnvelope<T>> {
  const normalized = path.startsWith("/") ? path : `/${path}`
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(`/api/manager${normalized}`, {
      ...init,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error
    throw new ManagerApiError(
      "Unable to reach the catering service. Check your connection and try again.",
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
    throw new ManagerApiError(message, response.status, code, errorBody?.details)
  }

  if (!isRecord(payload) || payload.success !== true) {
    throw new ManagerApiError(
      "The manager service returned an unexpected response.",
      502,
      "INVALID_RESPONSE"
    )
  }

  return payload as unknown as ManagerEnvelope<T>
}

/** Performs a manager request and returns only the `data` payload. */
export async function managerFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const envelope = await managerRequest<T>(path, init)
  return envelope.data
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ManagerApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return "Something went wrong. Please try again."
}
