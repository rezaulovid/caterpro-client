import {
  apiGet,
  getApiBaseUrl,
  isRecord,
  readNumber,
  readString,
} from "@/lib/api"
import type {
  CateringServicePackage,
  PublicServiceCategory,
  ServiceMenuItem,
  ServicePackagesResult,
} from "@/types/catering-services"

const PAGE_SIZE = 100

interface ApiList {
  items: unknown[]
  totalPages: number
}

function readApiList(payload: unknown, resource: string): ApiList {
  if (!isRecord(payload) || payload.success !== true || !Array.isArray(payload.data)) {
    throw new Error(`The CaterPro API returned an invalid ${resource} response.`)
  }

  const pagination = isRecord(payload.pagination) ? payload.pagination : null
  const reportedPages = pagination ? readNumber(pagination, ["totalPages"]) : null

  return {
    items: payload.data,
    totalPages:
      reportedPages !== null && Number.isInteger(reportedPages) && reportedPages > 0
        ? reportedPages
        : 1,
  }
}

function normalizeCategory(value: unknown): PublicServiceCategory | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["id", "_id"])
  const name = readString(value, ["name"])
  const slug = readString(value, ["slug"])
  const description = readString(value, ["description"])
  if (!id || !name || !slug || !description) return null

  const image = readString(value, ["image"])
  const icon = readString(value, ["icon"])

  return {
    id,
    name,
    slug,
    description,
    image: image ? resolveApiImageUrl(image) : null,
    icon,
    isActive: value.isActive === true,
  }
}

function normalizeMenuItem(value: unknown): ServiceMenuItem | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["id"])
  const name = readString(value, ["name"])
  const foodCategory = readString(value, ["foodCategory"])
  if (!id || !name || !foodCategory) return null

  const image = readString(value, ["image"])
  return {
    id,
    name,
    description: readString(value, ["description"]) ?? "",
    foodCategory,
    image: image ? resolveApiImageUrl(image) : null,
  }
}

function normalizePackage(value: unknown): CateringServicePackage | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["id", "_id"])
  const name = readString(value, ["name"])
  const categorySlug = readString(value, ["categorySlug"])
  const image = readString(value, ["image"])
  const pricePerPerson = readNumber(value, ["pricePerPerson"])
  const minimumGuests = readNumber(value, ["minimumGuests"])
  if (
    !id ||
    !name ||
    !categorySlug ||
    !image ||
    pricePerPerson === null ||
    minimumGuests === null ||
    !Array.isArray(value.menuItems)
  ) {
    return null
  }

  const menuItems = value.menuItems
    .map(normalizeMenuItem)
    .filter((item): item is ServiceMenuItem => item !== null)

  return {
    id,
    name,
    description: readString(value, ["description"]) ?? "",
    categorySlug,
    image: resolveApiImageUrl(image),
    imageAlt: readString(value, ["imageAlt"]) ?? `${name} catering package`,
    pricePerPerson,
    minimumGuests,
    menuItems,
    additionalInfo: readString(value, ["additionalInfo"]) ?? "",
  }
}

export function resolveApiImageUrl(image: string): string {
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image
  const baseUrl = getApiBaseUrl()
  if (!baseUrl) return image

  try {
    return new URL(image, `${baseUrl}/`).toString()
  } catch {
    return image
  }
}

export async function getPublicServiceCategory(
  categorySlug: string
): Promise<PublicServiceCategory | null> {
  const baseUrl = getApiBaseUrl()
  if (!baseUrl) return null

  try {
    const payload = await apiGet("/api/categories")
    const { items } = readApiList(payload, "categories")
    return (
      items
        .map(normalizeCategory)
        .find((category) => category?.slug === categorySlug) ?? null
    )
  } catch (error) {
    console.error("[catering-services] Failed to load category:", error)
    return null
  }
}

export async function getPublicServicePackages(
  categorySlug: string
): Promise<ServicePackagesResult> {
  if (!getApiBaseUrl()) {
    return {
      ok: false,
      error:
        "Live packages are temporarily unavailable because the catering service is not configured.",
    }
  }

  try {
    const packages: CateringServicePackage[] = []
    let totalPages = 1

    for (let page = 1; page <= totalPages; page += 1) {
      const query = new URLSearchParams({
        category: categorySlug,
        page: String(page),
        limit: String(PAGE_SIZE),
        sort: "newest",
      })
      const payload = await apiGet(`/api/packages?${query.toString()}`)
      const result = readApiList(payload, "packages")
      totalPages = result.totalPages

      for (const item of result.items) {
        const cateringPackage = normalizePackage(item)
        if (cateringPackage?.categorySlug === categorySlug) {
          packages.push(cateringPackage)
        }
      }
    }

    return { ok: true, data: packages }
  } catch (error) {
    console.error("[catering-services] Failed to load packages:", error)
    return {
      ok: false,
      error:
        "We couldn't load packages for this service right now. Please try again later.",
    }
  }
}
