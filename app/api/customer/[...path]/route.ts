import { NextResponse, type NextRequest } from "next/server"

import { auth } from "@/lib/auth"
import { normalizeUserRole } from "@/lib/auth-roles"

/**
 * Same-origin proxy for the Express customer API.
 *
 * 1. Verifies the BetterAuth session from the request cookies.
 * 2. Rejects anyone who is not an active `customer`.
 * 3. Only forwards the exact endpoints the customer dashboard needs.
 * 4. Mints a short-lived BetterAuth JWT (`/api/auth/token`) server-side.
 * 5. Forwards the request to `${API_BASE_URL}/api/*` with a Bearer token.
 *
 * The JWT and backend origin never reach the browser, and the Express API
 * still enforces its own JWT, role and record-ownership checks on every
 * request. Booking totals and payment amounts are calculated and verified by
 * the backend — never accepted from browser code.
 */

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const API_BASE = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/+$/, "")

const ALLOWED_METHODS = new Set(["GET", "POST", "PATCH", "DELETE"])

const OBJECT_ID = "[a-f0-9]{24}"

/** Exact method + path allow-list for the customer workspace. */
const ALLOWED_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp }> = [
  { method: "GET", pattern: /^analytics\/customer\/overview$/ },
  { method: "GET", pattern: /^bookings$/ },
  { method: "POST", pattern: /^bookings$/ },
  { method: "GET", pattern: new RegExp(`^bookings/${OBJECT_ID}$`, "i") },
  {
    method: "GET",
    pattern: new RegExp(`^bookings/${OBJECT_ID}/pdf$`, "i"),
  },
  { method: "PATCH", pattern: new RegExp(`^bookings/${OBJECT_ID}/cancel$`, "i") },
  { method: "GET", pattern: /^packages$/ },
  { method: "GET", pattern: new RegExp(`^packages/${OBJECT_ID}$`, "i") },
  { method: "GET", pattern: /^categories$/ },
  { method: "GET", pattern: /^payments$/ },
  { method: "POST", pattern: /^payments\/initiate$/ },
  { method: "GET", pattern: new RegExp(`^payments/${OBJECT_ID}$`, "i") },
  { method: "GET", pattern: /^profile$/ },
  { method: "PATCH", pattern: /^profile$/ },
  { method: "GET", pattern: /^notifications$/ },
  { method: "PATCH", pattern: /^notifications\/read-all$/ },
  {
    method: "PATCH",
    pattern: new RegExp(`^notifications/${OBJECT_ID}/read$`, "i"),
  },
  { method: "GET", pattern: /^wishlist$/ },
  { method: "POST", pattern: /^wishlist$/ },
  {
    method: "DELETE",
    pattern: new RegExp(`^wishlist/${OBJECT_ID}$`, "i"),
  },
]

interface RouteContext {
  params: Promise<{ path?: string[] }>
}

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    { success: false, error: { message, code } },
    { status, headers: { "Cache-Control": "no-store" } }
  )
}

function isAllowedRoute(method: string, path: string): boolean {
  return ALLOWED_ROUTES.some(
    (route) => route.method === method && route.pattern.test(path)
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

  if (segments.length === 0 || invalidSegment) {
    return errorResponse(400, "INVALID_PATH", "Invalid customer API path.")
  }

  const joined = segments.join("/")
  if (!isAllowedRoute(method, joined)) {
    return errorResponse(
      403,
      "ENDPOINT_NOT_ALLOWED",
      "This customer dashboard action is not available."
    )
  }

  let session: Awaited<ReturnType<typeof auth.api.getSession>>
  try {
    session = await auth.api.getSession({ headers: request.headers })
  } catch (error) {
    console.error("[customer-proxy] Unable to resolve session:", error)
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
      "Sign in with a customer account to continue."
    )
  }

  if (normalizeUserRole(session.user.role) !== "customer") {
    return errorResponse(
      403,
      "FORBIDDEN",
      "Customer access is required for this area."
    )
  }

  let token: string | undefined
  try {
    const issued = await auth.api.getToken({ headers: request.headers })
    token = issued?.token
  } catch (error) {
    console.error("[customer-proxy] Unable to issue API token:", error)
  }

  if (!token) {
    return errorResponse(
      401,
      "TOKEN_UNAVAILABLE",
      "Your session could not be verified. Please sign in again."
    )
  }

  const target = new URL(
    `${API_BASE}/api/${segments.map(encodeURIComponent).join("/")}`
  )
  target.search = request.nextUrl.search

  const wantsPdf = joined.endsWith("/pdf")
  const headers = new Headers({
    Authorization: `Bearer ${token}`,
    Accept: wantsPdf ? "application/pdf, application/json" : "application/json",
  })
  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  }

  if (method !== "GET") {
    const rawBody = await request.text()
    if (rawBody) {
      headers.set("Content-Type", "application/json")
      init.body = rawBody
    }
  }

  try {
    const upstream = await fetch(target, init)
    const contentType = upstream.headers.get("content-type") ?? ""

    if (contentType.toLowerCase().includes("application/pdf")) {
      const disposition =
        upstream.headers.get("content-disposition") ??
        'attachment; filename="CaterPro-Booking.pdf"'
      const safeDisposition = disposition.replace(/[\r\n]/g, "")
      return new NextResponse(await upstream.arrayBuffer(), {
        status: upstream.status,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": safeDisposition,
          "Cache-Control": "no-store",
        },
      })
    }

    const text = await upstream.text()

    let body: string
    try {
      body = JSON.stringify(JSON.parse(text))
    } catch {
      body = JSON.stringify({
        success: false,
        error: {
          message: "The CaterPro service returned an unexpected response.",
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
    console.error("[customer-proxy] Upstream request failed:", error)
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

export function DELETE(request: NextRequest, context: RouteContext) {
  return proxy(request, context)
}
