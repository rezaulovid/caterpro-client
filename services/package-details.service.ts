import { ApiError, apiGet, getApiBaseUrl, isRecord, readNumber, readString } from "@/lib/api"
import { resolveApiImageUrl } from "@/services/catering-services.service"
import type { CustomerPackage, CustomerPackageManager } from "@/types/customer"

export type PackageDetailsResult =
  | { ok: true; data: CustomerPackage }
  | { ok: false; notFound: boolean; error: string }

function normalizeManager(value: unknown): CustomerPackageManager | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["id"])
  const name = readString(value, ["name"])
  if (!id || !name) return null

  const image = readString(value, ["avatar"])
  const email = readString(value, ["email"])
  const phone = readString(value, ["phone"])

  return {
    id,
    name,
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    avatar: image ? resolveApiImageUrl(image) : null,
  }
}

function normalizePackage(value: unknown): CustomerPackage | null {
  if (!isRecord(value)) return null

  const id = readString(value, ["id"])
  const name = readString(value, ["name"])
  const category = readString(value, ["category"])
  const categorySlug = readString(value, ["categorySlug"])
  const categoryId = readString(value, ["categoryId"])
  const image = readString(value, ["image"])
  const pricePerPerson = readNumber(value, ["pricePerPerson"])
  const minimumGuests = readNumber(value, ["minimumGuests"])
  const status = readString(value, ["status"])

  if (
    !id ||
    !name ||
    !category ||
    !categorySlug ||
    !categoryId ||
    !image ||
    pricePerPerson === null ||
    minimumGuests === null ||
    !Number.isInteger(minimumGuests) ||
    minimumGuests < 1 ||
    pricePerPerson <= 0 ||
    (status !== "draft" && status !== "published" && status !== "archived")
  ) {
    return null
  }

  const gallery = Array.isArray(value.gallery)
    ? value.gallery
        .filter((entry): entry is string => typeof entry === "string")
        .map(resolveApiImageUrl)
    : []
  const menuItems = Array.isArray(value.menuItems)
    ? value.menuItems.flatMap((item) => {
        if (!isRecord(item)) return []

        const itemId = readString(item, ["id"])
        const itemName = readString(item, ["name"])
        const foodCategory = readString(item, ["foodCategory"])
        if (!itemId || !itemName || !foodCategory) return []

        const itemImage = readString(item, ["image"])
        return [
          {
            id: itemId,
            name: itemName,
            description: readString(item, ["description"]) ?? "",
            foodCategory,
            image: itemImage ? resolveApiImageUrl(itemImage) : null,
          },
        ]
      })
    : []

  const manager = normalizeManager(value.manager)

  return {
    id,
    name,
    description: readString(value, ["description"]) ?? "",
    category,
    categorySlug,
    categoryId,
    image: resolveApiImageUrl(image),
    imageAlt: readString(value, ["imageAlt"]) ?? `${name} catering package`,
    gallery,
    pricePerPerson,
    minimumGuests,
    menuItems,
    additionalInfo: readString(value, ["additionalInfo"]) ?? "",
    featured: value.featured === true,
    isVisible: value.isVisible === true,
    status,
    manager,
    createdAt: readString(value, ["createdAt"]) ?? "",
    updatedAt: readString(value, ["updatedAt"]) ?? "",
  }
}

export async function getPublicPackageDetails(
  packageId: string
): Promise<PackageDetailsResult> {
  if (!getApiBaseUrl()) {
    return {
      ok: false,
      notFound: false,
      error:
        "Package details are unavailable because the catering service is not configured.",
    }
  }

  try {
    const payload = await apiGet(`/api/packages/${encodeURIComponent(packageId)}`)
    if (!isRecord(payload) || payload.success !== true) {
      throw new Error("The CaterPro API returned an invalid package response.")
    }

    const cateringPackage = normalizePackage(payload.data)
    if (!cateringPackage) {
      throw new Error("The CaterPro API returned incomplete package details.")
    }

    return { ok: true, data: cateringPackage }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return {
        ok: false,
        notFound: true,
        error: "This catering package could not be found.",
      }
    }

    console.error("[package-details] Failed to load package:", error)
    return {
      ok: false,
      notFound: false,
      error:
        "We couldn't load this package right now. Please try again in a moment.",
    }
  }
}
