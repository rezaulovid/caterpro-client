import Link from "next/link"
import {
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TriangleAlert,
} from "lucide-react"

import { ServicePackageCard } from "@/components/catering-services/ServicePackageCard"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { getPackageCatalogueHref } from "@/lib/package-catalogue"
import { routes } from "@/constants/navigation"
import type {
  PackageCatalogueFilters,
  PackageCatalogueResult,
  PackageCatalogueSort,
  PublicServiceCategoriesResult,
} from "@/types/catering-services"

export interface PackageCatalogueFormValues {
  search: string
  category: string
  minPrice: string
  maxPrice: string
  sort: PackageCatalogueSort
}

export interface PackageCatalogueProps {
  categories: PublicServiceCategoriesResult
  result: PackageCatalogueResult | null
  filters: PackageCatalogueFilters
  formValues: PackageCatalogueFormValues
  validationError: string | null
}

function Alert({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <div
      role="alert"
      className="mt-6 flex items-start gap-4 rounded-2xl border border-brand-terracotta/25 bg-brand-cream/55 p-5 sm:p-6"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-terracotta/10 text-brand-terracotta-dark">
        <TriangleAlert aria-hidden="true" className="size-5" />
      </span>
      <div>
        <h3 className="font-display text-lg font-semibold text-brand-green">
          {title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-brand-muted">{message}</p>
      </div>
    </div>
  )
}

function CategoryNavigation({
  categories,
  filters,
}: {
  categories: PublicServiceCategoriesResult
  filters: PackageCatalogueFilters
}) {
  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-brand-green">
        Browse by category
      </h3>
      {!categories.ok ? (
        <p role="status" className="mt-2 text-sm text-brand-muted">
          {categories.error}
        </p>
      ) : (
        <nav aria-label="Catering package categories" className="mt-3">
          <ul className="flex list-none flex-wrap gap-2">
            <li>
              <Link
                href={getPackageCatalogueHref({ ...filters, category: undefined })}
                aria-current={!filters.category ? "page" : undefined}
                className={`inline-flex min-h-9 items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${
                  !filters.category
                    ? "border-brand-green bg-brand-green text-white"
                    : "border-brand-green/20 bg-white text-brand-green hover:bg-brand-green/5"
                }`}
              >
                All packages
              </Link>
            </li>
            {categories.data.map((category) => (
              <li key={category.id}>
                <Link
                  href={getPackageCatalogueHref({
                    ...filters,
                    category: category.slug,
                  })}
                  aria-current={
                    filters.category === category.slug ? "page" : undefined
                  }
                  className={`inline-flex min-h-9 items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${
                    filters.category === category.slug
                      ? "border-brand-green bg-brand-green text-white"
                      : "border-brand-green/20 bg-white text-brand-green hover:bg-brand-green/5"
                  }`}
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}

function PackageFilters({
  categories,
  formValues,
}: {
  categories: PublicServiceCategoriesResult
  formValues: PackageCatalogueFormValues
}) {
  const selectedCategoryExists =
    categories.ok &&
    categories.data.some((category) => category.slug === formValues.category)

  return (
    <form
      action={routes.packages}
      method="get"
      className="mt-7 rounded-2xl border border-brand-border bg-brand-cream/45 p-4 sm:p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="min-w-0 lg:col-span-2">
          <span className="text-xs font-semibold text-brand-ink">
            Search by package name
          </span>
          <span className="relative mt-1.5 block">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-muted"
            />
            <input
              type="search"
              name="search"
              maxLength={120}
              defaultValue={formValues.search}
              placeholder="Search catering packages"
              className="h-11 w-full rounded-xl border border-brand-border bg-white pr-3 pl-10 text-sm text-brand-ink outline-none transition focus:border-brand-green/50 focus:ring-2 focus:ring-brand-green/10"
            />
          </span>
        </label>

        <label className="min-w-0">
          <span className="text-xs font-semibold text-brand-ink">Category</span>
          <select
            name="category"
            defaultValue={formValues.category}
            className="mt-1.5 h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-green/50 focus:ring-2 focus:ring-brand-green/10"
          >
            <option value="">All categories</option>
            {formValues.category && !selectedCategoryExists ? (
              <option value={formValues.category}>{formValues.category}</option>
            ) : null}
            {categories.ok
              ? categories.data.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))
              : null}
          </select>
        </label>

        <label className="min-w-0">
          <span className="text-xs font-semibold text-brand-ink">
            Minimum price per person
          </span>
          <input
            type="number"
            name="minPrice"
            min="0"
            step="0.01"
            inputMode="decimal"
            defaultValue={formValues.minPrice}
            className="mt-1.5 h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-green/50 focus:ring-2 focus:ring-brand-green/10"
          />
        </label>

        <label className="min-w-0">
          <span className="text-xs font-semibold text-brand-ink">
            Maximum price per person
          </span>
          <input
            type="number"
            name="maxPrice"
            min="0"
            step="0.01"
            inputMode="decimal"
            defaultValue={formValues.maxPrice}
            className="mt-1.5 h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-green/50 focus:ring-2 focus:ring-brand-green/10"
          />
        </label>

        <label className="min-w-0">
          <span className="text-xs font-semibold text-brand-ink">Sort by</span>
          <select
            name="sort"
            defaultValue={formValues.sort}
            className="mt-1.5 h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-green/50 focus:ring-2 focus:ring-brand-green/10"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      <input type="hidden" name="page" value="1" />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-green px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          Apply filters
        </button>
        <Link
          href="/packages"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-brand-green/25 px-5 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Reset filters
        </Link>
      </div>

    </form>
  )
}

function PackagePagination({
  filters,
  page,
  totalPages,
}: {
  filters: PackageCatalogueFilters
  page: number
  totalPages: number
}) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Package result pages"
      className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-5"
    >
      <p className="text-sm text-brand-muted">
        Page <span className="font-semibold text-brand-ink">{page}</span> of{" "}
        <span className="font-semibold text-brand-ink">{totalPages}</span>
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link
            href={getPackageCatalogueHref(filters, page - 1)}
            rel="prev"
            className="inline-flex h-10 items-center gap-1 rounded-full border border-brand-green/25 px-4 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </Link>
        ) : null}
        {page < totalPages ? (
          <Link
            href={getPackageCatalogueHref(filters, page + 1)}
            rel="next"
            className="inline-flex h-10 items-center gap-1 rounded-full border border-brand-green/25 px-4 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  )
}

export function PackageCatalogue({
  categories,
  result,
  filters,
  formValues,
  validationError,
}: PackageCatalogueProps) {
  return (
    <section
      id="available-packages"
      aria-labelledby="package-catalogue-heading"
      className="scroll-mt-24 bg-white py-10 sm:py-14 lg:py-16"
    >
      <Container>
        <SectionHeading
          id="package-catalogue-heading"
          title="Find the right package"
          description="Compare published menus, per-person pricing, and guest minimums. Filter the catalogue to match your occasion and budget."
        />
        <CategoryNavigation categories={categories} filters={filters} />
        <PackageFilters
          categories={categories}
          formValues={formValues}
        />

        {validationError ? (
          <Alert title="Check your filters" message={validationError} />
        ) : result && !result.ok ? (
          <Alert
            title="Packages are temporarily unavailable"
            message={result.error}
          />
        ) : result?.ok && result.data.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-brand-green/25 bg-brand-cream/45 px-6 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-brand-green shadow-sm">
              <PackageSearch aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-brand-green">
              {filters.search ||
              filters.category ||
              filters.minPrice !== undefined ||
              filters.maxPrice !== undefined
                ? "No packages match these filters"
                : "No catering packages are available yet"}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
              {filters.search ||
              filters.category ||
              filters.minPrice !== undefined ||
              filters.maxPrice !== undefined
                ? "Try changing your search or price range, or reset the filters to see all available packages."
                : "Published packages from CaterPro catering managers will appear here."}
            </p>
            <Link
              href="/packages"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full border border-brand-green/25 px-5 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
            >
              Reset filters
            </Link>
          </div>
        ) : result?.ok ? (
          <>
            <p
              aria-live="polite"
              className="mt-7 text-sm text-brand-muted"
            >
              Showing{" "}
              <span className="font-semibold text-brand-ink">
                {result.pagination.total}
              </span>{" "}
              {result.pagination.total === 1 ? "package" : "packages"}
            </p>
            <ul className="mt-4 grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {result.data.map((cateringPackage) => (
                <li key={cateringPackage.id} className="flex">
                  <ServicePackageCard cateringPackage={cateringPackage} />
                </li>
              ))}
            </ul>
            <PackagePagination
              filters={filters}
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
            />
          </>
        ) : null}
      </Container>
    </section>
  )
}
