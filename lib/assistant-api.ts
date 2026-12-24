import { assistantConfig } from "@/constants/assistant"

/**
 * Browser-side client for the CaterPro Assistant.
 *
 * All requests go through the same-origin Next.js proxy at
 * `/api/assistant/chat`, which validates input and forwards to the Express
 * backend. The Gemini API key and backend origin stay strictly server-side.
 */

export interface AssistantChatMessage {
  role: "user" | "assistant"
  content: string
}

export interface AssistantChatResult {
  reply: string
  groundedPackages: number
}

export class AssistantApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(message: string, status: number, code = "REQUEST_FAILED") {
    super(message)
    this.name = "AssistantApiError"
    this.status = status
    this.code = code
  }
}

const REQUEST_TIMEOUT_MS = 35_000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** Sends a validated conversation to the CaterPro Assistant proxy. */
export async function askCaterProAssistant(
  messages: AssistantChatMessage[],
  options?: { signal?: AbortSignal }
): Promise<AssistantChatResult> {
  const cleanMessages = messages
    .filter(
      (message) =>
        (message.role === "user" || message.role === "assistant") &&
        message.content.trim().length > 0 &&
        message.content.trim().length <= assistantConfig.maxMessageLength
    )
    .map((message) => ({
      role: message.role,
      content: message.content.trim(),
    }))
    .slice(-assistantConfig.maxHistoryMessages)

  if (cleanMessages.length === 0 || cleanMessages[cleanMessages.length - 1].role !== "user") {
    throw new AssistantApiError("Please enter a message before sending.", 400, "INVALID_MESSAGE")
  }

  const controller = new AbortController()
  let timedOut = false
  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)
  const onExternalAbort = () => controller.abort()
  options?.signal?.addEventListener("abort", onExternalAbort, { once: true })

  try {
    const response = await fetch("/api/assistant/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ messages: cleanMessages }),
      signal: controller.signal,
    })

    const payload: unknown = await response.json().catch(() => null)

    if (!response.ok) {
      const error =
        isRecord(payload) && isRecord(payload.error) ? payload.error : null
      const message =
        typeof error?.message === "string" && error.message.trim()
          ? error.message
          : "CaterPro Assistant is temporarily unavailable. Please try again."
      const code =
        typeof error?.code === "string" ? error.code : "REQUEST_FAILED"
      throw new AssistantApiError(message, response.status, code)
    }

    const data =
      isRecord(payload) && isRecord(payload.data) ? payload.data : null
    const reply = typeof data?.reply === "string" ? data.reply.trim() : ""
    if (!reply) {
      throw new AssistantApiError(
        "CaterPro Assistant returned an empty answer. Please try again.",
        502,
        "AI_EMPTY_RESPONSE"
      )
    }

    return {
      reply,
      groundedPackages:
        typeof data?.groundedPackages === "number" && Number.isFinite(data.groundedPackages)
          ? data.groundedPackages
          : 0,
    }
  } catch (error) {
    if (error instanceof AssistantApiError) throw error
    if (timedOut) {
      throw new AssistantApiError(
        "CaterPro Assistant took too long to respond. Please try again.",
        0,
        "REQUEST_TIMEOUT"
      )
    }
    if (options?.signal?.aborted || controller.signal.aborted) {
      throw new AssistantApiError("Request cancelled.", 0, "REQUEST_CANCELLED")
    }
    throw new AssistantApiError(
      "Unable to reach CaterPro Assistant. Check your connection and try again.",
      0,
      "NETWORK_ERROR"
    )
  } finally {
    clearTimeout(timeoutId)
    options?.signal?.removeEventListener("abort", onExternalAbort)
  }
}
