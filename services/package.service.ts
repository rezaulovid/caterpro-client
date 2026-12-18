import { previewPackages } from "@/constants/home"
import {
  apiGet,
  extractCollection,
  getApiBaseUrl,
  getApiPath,
  isRecord,
  readBoolean,
  readNumber,
  readString,
  type UnknownRecord,
} from "@/lib/api"
import type {
  CateringPackage,
  PackageManager,
  ServiceResult,
} from "@/types/home"

/**
 * Featured catering packages service.
 *
 * Live mode: set both server-only env vars
 *   API_BASE_URL                e.g. https://api.example.com
 *   API_FEATURED_PACKAGES_PATH  e.g. /packages?featured=true
 *
 * The endpoint should return an array (or `{ data: [...] }` / `{ packages: [...] }`)
 * of package documents using `_id`/`id`, `name`, `description`, `category`
 * (string or `{ name, slug }`), `image`, `pricePerPerson`, `minimumGuests`,
 * `featured` and an optional `manager`.
 *
 * Preview mode: when either env var is missing, no request is made and the
 * clearly-labelled `previewPackages` samples are returned with `source: "preview"`.
 */
const FEATURED_PACKAGES_PATH_ENV = "API_FEATURED_PACKAGES_PATH"
const MAX_FEATURED_PACKAGES = 4
const PACKAGE_PLACEHOLDER_IMAGE = "/images/home/package-placeholder.jpg"

export async function getFeaturedPackages(): Promise<
  ServiceResult<CateringPackage[]>
> {
  const baseUrl = getApiBaseUrl()
  const path = getApiPath(FEATURED_PACKAGES_PATH_ENV)

  if (!baseUrl || !path) {
    return {
      ok: true,
      data: previewPackages.slice(0, MAX_FEATURED_PACKAGES),
      source: "preview",
    }
  }

  try {
    const payload = await apiGet(path)
    const items = extractCollection(payload, [
      "packages",
      "data",
      "items",
      "results",
    ])

    const packages = items
      .map((item) => normalizePackage(item, baseUrl))
      .filter((pkg): pkg is CateringPackage => pkg !== null)

    // The configured endpoint may return the whole catalogue; when packages
    // carry a `featured` flag, honour it so only featured items are shown.
    const flagged = packages.filter((pkg) => pkg.featured)
    const featured = flagged.length > 0 ? flagged : packages

    return {
      ok: true,
      data: featured.slice(0, MAX_FEATURED_PACKAGES),
      source: "api",
    }
  } catch (error) {
    console.error("[package.service] Failed to load featured packages:", error)
    return {
      ok: false,
      error:
        "We couldn't reach the package service right now. Please try again in a moment.",
    }
  }
}

function normalizePackage(
  value: unknown,
  baseUrl: string
): CateringPackage | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["_id", "id", "slug"])
  const name = readString(value, ["name", "title"])
  const pricePerPerson = readNumber(value, [
    "pricePerPerson",
    "price_per_person",
    "price",
  ])

  if (!id || !name || pricePerPerson === null) return null

  const categoryRecord = isRecord(value.category) ? value.category : null
  const categoryName = categoryRecord
    ? readString(categoryRecord, ["name", "title", "label"])
    : readString(value, ["category"])
  const categorySlug =
    (categoryRecord ? readString(categoryRecord, ["slug", "key"]) : null) ??
    toSlug(categoryName ?? "")

  const image =
    resolveImageUrl(
      readImageUrl(value, ["image", "imageUrl", "coverImage", "photo"]),
      baseUrl
    ) ?? PACKAGE_PLACEHOLDER_IMAGE

  return {
    id,
    name,
    description: readString(value, [
      "description",
      "shortDescription",
      "summary",
    ]) ?? "",
    category: categoryName ?? "Catering",
    categorySlug: categorySlug || "catering",
    image,
    imageAlt:
      readString(value, ["imageAlt", "image_alt"]) ?? `${name} catering package`,
    pricePerPerson,
    minimumGuests: Math.max(
      0,
      readNumber(value, [
        "minimumGuests",
        "minGuests",
        "minimum_guests",
        "min_guests",
      ]) ?? 0
    ),
    featured: readBoolean(value, ["featured", "isFeatured", "is_featured"]) ?? false,
    manager: normalizeManager(value.manager, baseUrl),
  }
}

function normalizeManager(
  value: unknown,
  baseUrl: string
): PackageManager | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["_id", "id"])
  const name = readString(value, ["name", "fullName"])
  if (!id || !name) return null

  const email = readString(value, ["email"])
  const phone = readString(value, ["phone", "phoneNumber"])
  const avatar = resolveImageUrl(
    readImageUrl(value, ["avatar", "image", "photo"]),
    baseUrl
  )

  return {
    id,
    name,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(avatar ? { avatar } : {}),
  }
}

/** Reads an image URL stored either as a plain string or as `{ url }`. */
function readImageUrl(
  source: UnknownRecord,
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

/** Resolves relative backend asset paths against the API origin. */
function resolveImageUrl(image: string | null, baseUrl: string): string | null {
  if (!image) return null
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image

  try {
    return new URL(image, `${baseUrl}/`).toString()
  } catch {
    return null
  }
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
