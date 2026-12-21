import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { PackageCatalogue } from "@/components/packages/PackageCatalogue"
import { ServiceHero } from "@/components/catering-services/ServiceHero"
import { getPackageCatalogueHref } from "@/lib/package-catalogue"
import {
  getPublicPackageCatalogue,
  getPublicServiceCategories,
} from "@/services/catering-services.service"
import type {
  PackageCatalogueFilters,
  PackageCatalogueSort,
} from "@/types/catering-services"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Explore Our Catering Packages",
  description:
    "Browse CaterPro's published catering packages, compare real menus and per-person prices, and find an option for your event.",
}

type SearchParams = Record<string, string | string[] | undefined>

interface PackagesPageProps {
  searchParams: Promise<SearchParams>
}

interface ParsedCatalogueFilters {
  filters: PackageCatalogueFilters
  formValues: {
    search: string
    category: string
    minPrice: string
    maxPrice: string
    sort: PackageCatalogueSort
  }
  error: string | null
}

function parseCatalogueFilters(params: SearchParams): ParsedCatalogueFilters {
  const errors: string[] = []
  const readValue = (key: string) => {
    const value = params[key]
    if (Array.isArray(value)) {
      errors.push(`Use only one value for ${key}.`)
      return ""
    }
    return value?.trim() ?? ""
  }

  const search = readValue("search")
  const category = readValue("category")
  const minPriceValue = readValue("minPrice")
  const maxPriceValue = readValue("maxPrice")
  const sortValue = readValue("sort")
  const pageValue = readValue("page")

  if (search.length > 120) {
    errors.push("Search text must be 120 characters or fewer.")
  }
  if (category.length > 120) {
    errors.push("Category must be 120 characters or fewer.")
  }

  const parsePrice = (value: string, label: string) => {
    if (!value) return undefined
    const price = Number(value)
    if (!Number.isFinite(price) || price < 0) {
      errors.push(`${label} must be a non-negative number.`)
      return undefined
    }
    return price
  }

  const minPrice = parsePrice(minPriceValue, "Minimum price")
  const maxPrice = parsePrice(maxPriceValue, "Maximum price")
  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    errors.push("Minimum price cannot be greater than maximum price.")
  }

  const validSorts = [
    "newest",
    "price-asc",
    "price-desc",
  ] as const satisfies readonly PackageCatalogueSort[]
  const sort = validSorts.find((option) => option === sortValue) ?? "newest"
  if (sortValue && !validSorts.some((option) => option === sortValue)) {
    errors.push("Choose a supported package sort order.")
  }

  const page = pageValue ? Number(pageValue) : 1
  if (!Number.isSafeInteger(page) || page < 1) {
    errors.push("Page number must be a positive whole number.")
  }

  return {
    filters: {
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
      ...(minPrice !== undefined ? { minPrice } : {}),
      ...(maxPrice !== undefined ? { maxPrice } : {}),
      sort,
      page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    },
    formValues: {
      search,
      category,
      minPrice: minPrice !== undefined ? minPriceValue : "",
      maxPrice: maxPrice !== undefined ? maxPriceValue : "",
      sort,
    },
    error: errors.length > 0 ? errors.join(" ") : null,
  }
}

export default async function PackagesPage({
  searchParams,
}: PackagesPageProps) {
  const [params, categories] = await Promise.all([
    searchParams,
    getPublicServiceCategories(),
  ])
  const parsed = parseCatalogueFilters(params)
  const result = parsed.error
    ? null
    : await getPublicPackageCatalogue(parsed.filters)

  if (result?.ok) {
    const lastPage = Math.max(result.pagination.totalPages, 1)
    if ((parsed.filters.page ?? 1) > lastPage) {
      redirect(getPackageCatalogueHref(parsed.filters, lastPage))
    }
  }

  return (
    <>
      <ServiceHero
        title="Explore Our Catering Packages"
        description="Find a menu for your occasion, compare real package details and prices, and send a booking request to the catering manager."
        image="/images/home/hero-catering.jpg"
        imageAlt="Catered dining table prepared for a special event"
      />
      <PackageCatalogue
        categories={categories}
        result={result}
        filters={parsed.filters}
        formValues={parsed.formValues}
        validationError={parsed.error}
      />
    </>
  )
}
