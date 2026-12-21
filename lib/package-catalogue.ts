import type { PackageCatalogueFilters } from "@/types/catering-services"

export function getPackageCatalogueHref(
  filters: PackageCatalogueFilters,
  page = 1
): string {
  const query = new URLSearchParams()
  if (filters.search) query.set("search", filters.search)
  if (filters.category) query.set("category", filters.category)
  if (filters.minPrice !== undefined) {
    query.set("minPrice", String(filters.minPrice))
  }
  if (filters.maxPrice !== undefined) {
    query.set("maxPrice", String(filters.maxPrice))
  }
  if (filters.sort && filters.sort !== "newest") {
    query.set("sort", filters.sort)
  }
  if (page > 1) query.set("page", String(page))

  const queryString = query.toString()
  return queryString ? `/packages?${queryString}` : "/packages"
}
