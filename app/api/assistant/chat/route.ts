import { NextResponse, type NextRequest } from "next/server"

import { assistantConfig } from "@/constants/assistant"
import type { AssistantChatMessage } from "@/lib/assistant-api"

/**
 * Same-origin proxy for the public CaterPro Assistant endpoint.
 *
 * Keeps the Express origin and Gemini credentials exclusively on the server,
 * validates incoming messages before spending an AI request, and applies a
 * per-visitor rate limit because the upstream Express limiter only sees this
 * server's IP when requests are proxied.
 */

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const API_BASE = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/+$/, "")

const MAX_BODY_BYTES = 32_000
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 20

interface RateBucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, RateBucket>()

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const candidate = forwarded?.split(",")[0]?.trim()
  return candidate || request.headers.get("x-real-ip")?.trim() || "local"
}

function isRateLimited(key: string): boolean {
  const now = Date.now()
  if (buckets.size > 500) {
    for (const [entryKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(entryKey)
    }
  }

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }

  bucket.count += 1
  return bucket.count > RATE_LIMIT_MAX
}

function jsonError(status: number, code: string, message: string) {
  return NextResponse.json(
    { success: false, error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } }
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function validateMessages(body: unknown): AssistantChatMessage[] | null {
  if (!isRecord(body) || !Array.isArray(body.messages)) return null
  if (body.messages.length < 1 || body.messages.length > assistantConfig.maxHistoryMessages) {
    return null
  }

  const messages: AssistantChatMessage[] = []
  for (const item of body.messages) {
    if (!isRecord(item)) return null
    if (item.role !== "user" && item.role !== "assistant") return null
    if (typeof item.content !== "string") return null

    const content = item.content.trim()
    if (content.length === 0 || content.length > assistantConfig.maxMessageLength) {
      return null
    }
    messages.push({ role: item.role, content })
  }

  if (messages[messages.length - 1].role !== "user") return null
  return messages
}

export async function POST(request: NextRequest) {
  if (isRateLimited(clientKey(request))) {
    return jsonError(
      429,
      "RATE_LIMITED",
      "You've sent several messages quickly. Please wait a moment before asking again."
    )
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0)
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return jsonError(413, "MESSAGE_TOO_LONG", "Your message is too long. Please shorten it and try again.")
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return jsonError(400, "INVALID_REQUEST", "Unable to read your message. Please try again.")
  }

  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonError(413, "MESSAGE_TOO_LONG", "Your message is too long. Please shorten it and try again.")
  }

  let payload: unknown
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return jsonError(422, "INVALID_JSON", "Please send a valid message.")
  }

  const messages = validateMessages(payload)
  if (!messages) {
    return jsonError(
      422,
      "INVALID_MESSAGE",
      `Please enter a message of 1–${assistantConfig.maxMessageLength} characters.`
    )
  }

  try {
    const upstream = await fetch(`${API_BASE}/api/assistant/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ messages }),
      cache: "no-store",
      signal: AbortSignal.timeout(35_000),
    })

    const data: unknown = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      const error = isRecord(data) && isRecord(data.error) ? data.error : null
      const message =
        typeof error?.message === "string" && error.message.trim().length > 0
          ? error.message.slice(0, 500)
          : "CaterPro Assistant is temporarily unavailable. Please try again."
      const code =
        typeof error?.code === "string" && /^[A-Z0-9_]{1,40}$/.test(error.code)
          ? error.code
          : "AI_PROVIDER_ERROR"
      return jsonError(upstream.status, code, message)
    }

    const result = isRecord(data) && isRecord(data.data) ? data.data : null
    const reply = typeof result?.reply === "string" ? result.reply.trim() : ""
    if (!reply) {
      return jsonError(
        502,
        "AI_EMPTY_RESPONSE",
        "CaterPro Assistant did not return an answer. Please try again."
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          reply,
          groundedPackages:
            typeof result?.groundedPackages === "number" && Number.isFinite(result.groundedPackages)
              ? result.groundedPackages
              : 0,
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("[assistant-proxy] Upstream request failed:", error)
    return jsonError(
      502,
      "AI_PROVIDER_ERROR",
      "CaterPro Assistant is temporarily unavailable. Please try again in a moment."
    )
  }
}
