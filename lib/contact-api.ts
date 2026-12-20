import type { ContactInquiryPayload } from "@/types/contact"

const REQUEST_TIMEOUT_MS = 12_000

export class ContactApiError extends Error {
  readonly status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = "ContactApiError"
    this.status = status
  }
}

function getFailureMessage(status: number): string {
  if (status === 422) return "Please review the form fields and try again."
  if (status === 429) {
    return "Too many messages were submitted. Please wait a moment and try again."
  }
  if (status >= 500) {
    return "The contact service is temporarily unavailable. Please try again later."
  }
  return "Your message could not be submitted. Please check the form and try again."
}

function isSuccessfulResponse(
  value: unknown
): value is { success: true; data: { id: string } } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }

  const envelope = value as Record<string, unknown>
  if (envelope.success !== true || typeof envelope.data !== "object") {
    return false
  }

  if (
    envelope.data === null ||
    Array.isArray(envelope.data)
  ) {
    return false
  }

  const data = envelope.data as Record<string, unknown>
  return typeof data.id === "string" && data.id.length > 0
}

export async function submitContactInquiry(
  input: ContactInquiryPayload
): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
  if (!baseUrl) {
    throw new ContactApiError(
      "The contact form is not connected to the CaterPro API yet."
    )
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  )

  try {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
      credentials: "omit",
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new ContactApiError(
        getFailureMessage(response.status),
        response.status
      )
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new ContactApiError(
        "The contact service returned an unexpected response.",
        response.status
      )
    }

    if (!isSuccessfulResponse(payload)) {
      throw new ContactApiError(
        "The contact service returned an unexpected response.",
        response.status
      )
    }
  } catch (error) {
    if (error instanceof ContactApiError) throw error

    if (controller.signal.aborted) {
      throw new ContactApiError(
        "The request timed out. Please try again."
      )
    }

    throw new ContactApiError(
      "We could not reach the contact service. Check your connection and try again."
    )
  } finally {
    clearTimeout(timeoutId)
  }
}
