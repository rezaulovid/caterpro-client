import {
  apiGet,
  extractCollection,
  getApiBaseUrl,
  getApiPath,
  isRecord,
  readBoolean,
  readNumber,
  readString,
} from "@/lib/api"
import type {
  ReviewApprovalStatus,
  ServiceResult,
  Testimonial,
} from "@/types/home"

/**
 * Approved customer testimonials service.
 *
 * Live mode: set both server-only env vars
 *   API_BASE_URL                      e.g. https://api.example.com
 *   API_APPROVED_TESTIMONIALS_PATH    e.g. /testimonials?status=approved
 *
 * Expected documents: `_id`/`id`, `customerName` (or customer/user `name`),
 * `profileImage`, `eventType`, `rating`, `review` and `approvalStatus`
 * ("approved" | "published" | "pending" | "rejected") or `isApproved: true`.
 *
 * Only reviews whose approval status is "approved" or "published" are returned.
 * No testimonials are invented: when the backend is not configured the service
 * returns an empty list with `source: "none"`, and the homepage shows its
 * empty state.
 */
const APPROVED_TESTIMONIALS_PATH_ENV = "API_APPROVED_TESTIMONIALS_PATH"
const APPROVED_STATUSES: ReadonlySet<ReviewApprovalStatus> = new Set([
  "approved",
  "published",
])

export async function getApprovedTestimonials(): Promise<
  ServiceResult<Testimonial[]>
> {
  const baseUrl = getApiBaseUrl()
  const path = getApiPath(APPROVED_TESTIMONIALS_PATH_ENV)

  if (!baseUrl || !path) {
    return { ok: true, data: [], source: "none" }
  }

  try {
    const payload = await apiGet(path)
    const items = extractCollection(payload, [
      "testimonials",
      "reviews",
      "data",
      "items",
      "results",
    ])

    const testimonials = items
      .map((item) => normalizeTestimonial(item, baseUrl))
      .filter((item): item is Testimonial => item !== null)
      .filter((item) => APPROVED_STATUSES.has(item.approvalStatus))

    return { ok: true, data: testimonials, source: "api" }
  } catch (error) {
    console.error("[testimonial.service] Failed to load testimonials:", error)
    return {
      ok: false,
      error:
        "We couldn't load customer reviews at the moment. Please try again shortly.",
    }
  }
}

function normalizeTestimonial(
  value: unknown,
  baseUrl: string
): Testimonial | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["_id", "id"])
  const customerRecord = isRecord(value.customer)
    ? value.customer
    : isRecord(value.user)
      ? value.user
      : null

  const customerName =
    readString(value, ["customerName", "customer_name"]) ??
    (customerRecord ? readString(customerRecord, ["name", "fullName"]) : null)
  const review = readString(value, ["review", "comment", "text", "content"])
  const rating = readNumber(value, ["rating", "stars"])

  if (!id || !customerName || !review || rating === null) return null

  const statusValue = readString(value, [
    "approvalStatus",
    "approval_status",
    "status",
    "moderationStatus",
  ])?.toLowerCase()

  const approvedFlag =
    readBoolean(value, ["isApproved", "approved", "isPublished", "published"]) ===
    true

  const approvalStatus: ReviewApprovalStatus =
    statusValue === "approved"
      ? "approved"
      : statusValue === "published"
        ? "published"
        : statusValue === "rejected"
          ? "rejected"
          : approvedFlag
            ? "approved"
            : "pending"

  const eventType =
    readString(value, ["eventType", "event_type", "occasion"]) ??
    "Catering Event"

  const profileImageSource =
    readImageUrl(value, ["profileImage", "profile_image", "avatar", "photo", "image"]) ??
    (customerRecord
      ? readImageUrl(customerRecord, [
          "profileImage",
          "profile_image",
          "avatar",
          "image",
        ])
      : null)

  return {
    id,
    customerName,
    profileImage: resolveImageUrl(profileImageSource, baseUrl),
    eventType,
    rating: Math.min(5, Math.max(1, Math.round(rating))),
    review,
    approvalStatus,
    createdAt: readString(value, ["createdAt", "created_at", "date"]) ?? null,
  }
}

function readImageUrl(
  source: Record<string, unknown>,
  keys: readonly string[]
): string | null {
  for (const key of keys) {
    const value = source[key]

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim()
    }

    if (isRecord(value)) {
      const nested = readString(value, ["url", "secure_url", "src", "path"])
      if (nested) return nested
    }
  }

  return null
}

function resolveImageUrl(image: string | null, baseUrl: string): string | null {
  if (!image) return null
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image

  try {
    return new URL(image, `${baseUrl}/`).toString()
  } catch {
    return null
  }
}
