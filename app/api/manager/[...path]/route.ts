import { NextResponse, type NextRequest } from "next/server"

import { auth } from "@/lib/auth"
import { normalizeUserRole } from "@/lib/auth-roles"

/**
 * Same-origin proxy for the Express API used by the Catering Manager
 * dashboard.
 *
 * 1. Verifies the BetterAuth session from the request cookies.
 * 2. Rejects anyone who is not an active `catering_manager`.
 * 3. Mints a short-lived BetterAuth JWT (`/api/auth/token`) server-side.
 * 4. Forwards the request to `${API_BASE_URL}/api/*` with a Bearer token.
 *
 * The JWT and backend origin never reach the browser, and the Express API
 * still enforces its own JWT + RBAC + ownership checks on every request.
 * Only the API surfaces needed by the manager workspace are exposed.
 */

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const API_BASE = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/+$/, "")

const ALLOWED_METHODS = new Set(["GET", "POST", "PATCH", "PUT", "DELETE"])

/** First path segment allowlist. The backend remains the source of truth. */
const ALLOWED_ROOT_SEGMENTS = new Set([
  "analytics",
  "bookings",
  "categories",
  "manager",
  "notifications",
  "packages",
  "payments",
  "profile",
])

interface RouteContext {
  params: Promise<{ path?: string[] }>
}

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    { success: false, error: { message, code } },
    { status, headers: { "Cache-Control": "no-store" } }
  )
}

async function proxy(request: NextRequest, context: RouteContext) {
  const method = request.method.toUpperCase()
  if (!ALLOWED_METHODS.has(method)) {
    return errorResponse(405, "METHOD_NOT_ALLOWED", "Method not allowed.")
  }

  const { path } = await context.params
  const segments = (path ?? []).filter(Boolean)
  const invalidSegment = segments.some(
    (segment) =>
      segment === "." ||
      segment === ".." ||
      segment.includes("/") ||
      segment.includes("\\")
  )

  if (
    segments.length === 0 ||
    invalidSegment ||
    !ALLOWED_ROOT_SEGMENTS.has(segments[0])
  ) {
    return errorResponse(400, "INVALID_PATH", "Invalid manager API path.")
  }

  let session: Awaited<ReturnType<typeof auth.api.getSession>>
  try {
    session = await auth.api.getSession({ headers: request.headers })
  } catch (error) {
    console.error("[manager-proxy] Unable to resolve session:", error)
    return errorResponse(
      503,
      "AUTH_UNAVAILABLE",
      "Authentication is temporarily unavailable. Please try again."
    )
  }

  if (!session?.user) {
    return errorResponse(
      401,
      "UNAUTHENTICATED",
      "Sign in with a catering manager account to continue."
    )
  }

  if (normalizeUserRole(session.user.role) !== "catering_manager") {
    return errorResponse(
      403,
      "FORBIDDEN",
      "Catering manager access is required for this area."
    )
  }

  let token: string | undefined
  try {
    const issued = await auth.api.getToken({ headers: request.headers })
    token = issued?.token
  } catch (error) {
    console.error("[manager-proxy] Unable to issue API token:", error)
  }

  if (!token) {
    return errorResponse(
      401,
      "TOKEN_UNAVAILABLE",
      "Your manager session could not be verified. Please sign in again."
    )
  }

  const target = new URL(
    `${API_BASE}/api/${segments.map(encodeURIComponent).join("/")}`
  )
  target.search = request.nextUrl.search

  const headers = new Headers({
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  })
  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  }

  if (method !== "GET" && method !== "DELETE") {
    const rawBody = await request.text()
    if (rawBody) {
      headers.set("Content-Type", "application/json")
      init.body = rawBody
    }
  }

  try {
    const upstream = await fetch(target, init)
    const text = await upstream.text()

    let body: string
    try {
      body = JSON.stringify(JSON.parse(text))
    } catch {
      body = JSON.stringify({
        success: false,
        error: {
          message: "The manager service returned an unexpected response.",
          code: "INVALID_UPSTREAM_RESPONSE",
        },
      })
    }

    return new NextResponse(body, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    console.error("[manager-proxy] Upstream request failed:", error)
    return errorResponse(
      502,
      "API_UNAVAILABLE",
      "The CaterPro API is unavailable right now. Please try again."
    )
  }
}

export function GET(request: NextRequest, context: RouteContext) {
  return proxy(request, context)
}

export function POST(request: NextRequest, context: RouteContext) {
  return proxy(request, context)
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return proxy(request, context)
}

export function PUT(request: NextRequest, context: RouteContext) {
  return proxy(request, context)
}

export function DELETE(request: NextRequest, context: RouteContext) {
  return proxy(request, context)
}
