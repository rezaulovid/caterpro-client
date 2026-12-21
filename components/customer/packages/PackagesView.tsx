"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { PackageSearch, RotateCcw, UtensilsCrossed } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { Select } from "@/components/admin/ui/Field"
import { FilterField, FilterToolbar } from "@/components/admin/ui/FilterBar"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { Pagination } from "@/components/admin/ui/Pagination"
import { SearchInput } from "@/components/admin/ui/SearchInput"
import {
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/admin/ui/States"
import {
  CUSTOMER_PACKAGE_PAGE_SIZE,
  PACKAGE_SORT_OPTIONS,
  type PackageSort,
} from "@/constants/customer"
import { useDebouncedValue } from "@/hooks/use-admin-api"
import { useCustomerPagination } from "@/hooks/use-customer-pagination"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { formatNumber } from "@/lib/admin-format"
import { buildCustomerQueryString } from "@/lib/customer-api"
import type {
  CustomerCategory,
  CustomerListEnvelope,
  CustomerPackage,
} from "@/types/customer"

import { BookingRequestDialog } from "./BookingRequestDialog"
import { PackageCard } from "./PackageCard"
import { PackageDetailDialog } from "./PackageDetailDialog"

function PackageGridSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading catering packages"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card"
        >
          <Skeleton className="h-48 w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="mt-2 h-16 w-full rounded-xl" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}

export interface PackagesViewProps {
  /** Optional search term (for example from the header quick search). */
  initialSearch?: string
}

/**
 * Explore Packages: published catering packages from the live API with search,
 * category filter, sorting, pagination and a booking-request flow.
 */
export function PackagesView({ initialSearch = "" }: PackagesViewProps) {
  const [searchInput, setSearchInput] = useState(initialSearch)
  const debouncedSearch = useDebouncedValue(searchInput, 350)
  const [category, setCategory] = useState("")
  const [sort, setSort] = useState<PackageSort>("newest")
  const [bookingRequest, setBookingRequest] = useState<{
    pkg: CustomerPackage
    requestId: number
  } | null>(null)

  const [detailPackage, setDetailPackage] = useState<CustomerPackage | null>(
    null
  )
  const bookingTimerRef = useRef<number | null>(null)
  const bookingRequestIdRef = useRef(0)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Any filter change produces a new key, which derives page 1 automatically.
  const [page, setPage] = useCustomerPagination(
    `${debouncedSearch}\u0000${category}\u0000${sort}`
  )

  useEffect(
    () => () => {
      if (bookingTimerRef.current !== null) {
        window.clearTimeout(bookingTimerRef.current)
      }
    },
    []
  )

  const trimmedSearch = debouncedSearch.trim()
  const path = useMemo(
    () =>
      `/packages${buildCustomerQueryString({
        page,
        limit: CUSTOMER_PACKAGE_PAGE_SIZE,
        sort,
        search: trimmedSearch || undefined,
        category: category || undefined,
      })}`,
    [page, sort, trimmedSearch, category]
  )

  const packagesQuery = useCustomerQuery<
    CustomerListEnvelope<CustomerPackage>
  >(path, { raw: true })
  const categoriesQuery = useCustomerQuery<CustomerCategory[]>("/categories")

  const packages = packagesQuery.data?.data ?? []
  const pagination = packagesQuery.data?.pagination ?? {
    page,
    limit: CUSTOMER_PACKAGE_PAGE_SIZE,
    total: packages.length,
    totalPages: packages.length > 0 ? 1 : 0,
  }
  const categories = categoriesQuery.data ?? []
  const hasFilters = Boolean(trimmedSearch || category)
  const isInitialLoading =
    packagesQuery.isLoading && packagesQuery.data === null

  const clearFilters = () => {
    setSearchInput("")
    setCategory("")
    setSort("newest")
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const handleRequestBooking = (pkg: CustomerPackage) => {
    setDetailPackage(null)
    if (bookingTimerRef.current !== null) {
      window.clearTimeout(bookingTimerRef.current)
    }
    // Let the detail dialog close and release its scroll lock first.
    bookingTimerRef.current = window.setTimeout(() => {
      bookingTimerRef.current = null
      bookingRequestIdRef.current += 1
      setBookingRequest({ pkg, requestId: bookingRequestIdRef.current })
    }, 220)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explore Packages"
        title="Find catering for your occasion"
        description="Browse live menus from verified CaterPro caterers. Open any package to see the full menu, then send a booking request — no payment is needed until your event is completed."
      />

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
          <FilterField label="Search packages">
            <SearchInput
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search by name, cuisine or keyword…"
              ariaLabel="Search catering packages"
            />
          </FilterField>
          <FilterField label="Category">
            <Select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter packages by category"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Sort by">
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as PackageSort)}
              aria-label="Sort packages"
            >
              {PACKAGE_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>
        </div>
      </FilterToolbar>

      <div ref={resultsRef} className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-admin-muted" aria-live="polite">
            {isInitialLoading ? (
              "Loading catering packages…"
            ) : packagesQuery.error ? (
              "Packages unavailable"
            ) : (
              <>
                <span className="font-semibold text-admin-ink">
                  {formatNumber(pagination.total)}
                </span>{" "}
                published package{pagination.total === 1 ? "" : "s"}
                {hasFilters ? " match your filters" : " available to book"}
              </>
            )}
          </p>
          {hasFilters ? (
            <AdminButton variant="ghost" size="sm" onClick={clearFilters}>
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Clear filters
            </AdminButton>
          ) : null}
        </div>

        {packagesQuery.error ? (
          <ErrorState
            title="We couldn’t load the packages"
            message={packagesQuery.error}
            onRetry={packagesQuery.refresh}
          />
        ) : isInitialLoading ? (
          <PackageGridSkeleton />
        ) : packages.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={
              hasFilters
                ? "No packages match your search"
                : "No packages are published yet"
            }
            description={
              hasFilters
                ? "Try a different keyword or category, or clear the filters to see every published package."
                : "Catering managers are still preparing their menus. Please check back shortly — new packages will appear here as soon as they’re published."
            }
            className="bg-admin-ivory"
            action={
              hasFilters ? (
                <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  Clear filters
                </AdminButton>
              ) : (
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={packagesQuery.refresh}
                >
                  <UtensilsCrossed aria-hidden="true" className="size-3.5" />
                  Refresh packages
                </AdminButton>
              )
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  onViewDetails={setDetailPackage}
                />
              ))}
            </div>
            <Pagination
              pagination={pagination}
              onPageChange={handlePageChange}
              disabled={packagesQuery.isLoading}
            />
          </>
        )}
      </div>

      <PackageDetailDialog
        key={detailPackage?.id ?? "closed"}
        pkg={detailPackage}
        open={detailPackage !== null}
        onOpenChange={(open) => {
          if (!open) setDetailPackage(null)
        }}
        onRequestBooking={handleRequestBooking}
      />

      {bookingRequest ? (
        <BookingRequestDialog
          key={`${bookingRequest.pkg.id}-${bookingRequest.requestId}`}
          open
          onOpenChange={(open) => {
            if (!open) setBookingRequest(null)
          }}
          pkg={bookingRequest.pkg}
        />
      ) : null}
    </div>
  )
}
