/**
 * Server-side HTTP client for the CaterPro backend.
 *
 * Only server components and services import this module, so `API_BASE_URL`
 * and the endpoint path variables are never exposed to the browser.
 *
 * Integration contract (all optional, server-only env vars):
 *   API_BASE_URL                      Origin of the CaterPro API, e.g. https://api.example.com
 *   API_FEATURED_PACKAGES_PATH        Path returning featured packages, e.g. /packages?featured=true
 *   API_APPROVED_TESTIMONIALS_PATH    Path returning approved/published reviews
 *
 * When a variable is missing no request is attempted, so no endpoint is
 * assumed or invented by the frontend.
 */

const REQUEST_TIMEOUT_MS = 8_000

export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, options?: { status?: number; cause?: unknown }) {
    super(message, { cause: options?.cause })
    this.name = "ApiError"
    this.status = options?.status
  }
}

/** Reads the configured API origin, or `null` when the backend is not connected. */
export function getApiBaseUrl(): string | null {
  // Server-only API_BASE_URL is preferred; NEXT_PUBLIC_API_URL is accepted as a
  // fallback because the client env in this project defines it (and the customer
  // API proxy uses the same resolution order).
  const raw = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL
  if (!raw) return null

  const trimmed = raw.trim().replace(/\/+$/, "")
  return trimmed.length > 0 ? trimmed : null
}

/** Reads a configured endpoint path (leading slash added when missing). */
export function getApiPath(envVarName: string): string | null {
  const raw = process.env[envVarName]
  if (!raw) return null

  const trimmed = raw.trim()
  if (!trimmed) return null

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`
}

/** Performs a GET request against the configured backend and returns parsed JSON. */
export async function apiGet(path: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<unknown> {
  const baseUrl = getApiBaseUrl()
  if (!baseUrl) {
    throw new ApiError("The CaterPro API base URL is not configured.")
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new ApiError(`The CaterPro API responded with status ${response.status}.`, {
        status: response.status,
      })
    }

    try {
      return (await response.json()) as unknown
    } catch (cause) {
      throw new ApiError("The CaterPro API returned an invalid JSON response.", { cause })
    }
  } catch (error) {
    if (error instanceof ApiError) throw error

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("The CaterPro API request timed out.", { cause: error })
    }

    throw new ApiError("The CaterPro API could not be reached.", { cause: error })
  } finally {
    clearTimeout(timeoutId)
  }
}

export type UnknownRecord = Record<string, unknown>

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** Returns the first non-empty string (or finite number) found under `keys`. */
export function readString(source: UnknownRecord, keys: readonly string[]): string | null {
  for (const key of keys) {
    const value = source[key]

    if (typeof value === "string") {
      const trimmed = value.trim()
      if (trimmed.length > 0) return trimmed
    }

    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value)
    }
  }

  return null
}

/** Returns the first finite number found under `keys`, parsing numeric strings. */
export function readNumber(source: UnknownRecord, keys: readonly string[]): number | null {
  for (const key of keys) {
    const value = source[key]

    if (typeof value === "number" && Number.isFinite(value)) {
      return value
    }

    if (typeof value === "string" && value.trim().length > 0) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }

  return null
}

/** Returns the first boolean found under `keys`, parsing "true"/"false" strings. */
export function readBoolean(source: UnknownRecord, keys: readonly string[]): boolean | null {
  for (const key of keys) {
    const value = source[key]

    if (typeof value === "boolean") return value
    if (value === "true") return true
    if (value === "false") return false
  }

  return null
}

/**
 * Extracts a list from common REST envelope shapes: a bare array, `{ data: [] }`,
 * `{ packages: [] }`, `{ data: { items: [] } }`, and similar variants.
 */
export function extractCollection(
  payload: unknown,
  keys: readonly string[],
  nestedKeys: readonly string[] = ["items", "docs", "results", "data"]
): unknown[] {
  if (Array.isArray(payload)) return payload
  if (!isRecord(payload)) return []

  for (const key of keys) {
    const value = payload[key]
    if (Array.isArray(value)) return value

    if (isRecord(value)) {
      for (const nestedKey of nestedKeys) {
        const nested = value[nestedKey]
        if (Array.isArray(nested)) return nested
      }
    }
  }

  return []
}
