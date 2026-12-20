"use client"

import { useState } from "react"
import Link from "next/link"
import { AlertTriangle, CalendarCheck, Info, RefreshCw, X } from "lucide-react"

import {
  ADMIN_PAGE_SIZE,
  BOOKING_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  adminRoutes,
} from "@/constants/admin"
import { useAdminQuery, useDebouncedValue } from "@/hooks/use-admin-api"
import { buildQueryString } from "@/lib/admin-api"
import type {
  AdminBooking,
  AdminListEnvelope,
  AdminManager,
  BookingStatus,
  PaymentStatus,
} from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { FilterField, FilterToolbar, InfoNotice } from "../ui/FilterBar"
import { Input, Select } from "../ui/Field"
import { PageHeader } from "../ui/PageHeader"
import { Pagination } from "../ui/Pagination"
import { SearchInput } from "../ui/SearchInput"
import { EmptyState, ErrorState, TableSkeleton } from "../ui/States"
import { TableShell } from "../ui/Table"
import { BookingDetailDialog } from "./BookingDetailDialog"
import { BookingTable } from "./BookingTable"

type StatusFilter = "all" | BookingStatus
type PaymentFilter = "all" | PaymentStatus
type SortOption = "newest" | "oldest" | "event-date"

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest requests first" },
  { value: "oldest", label: "Oldest requests first" },
  { value: "event-date", label: "Event date (soonest first)" },
]

/**
 * Booking monitoring (`/dashboard/admin/bookings`): search, filter and inspect
 * every booking. Administrators observe only; the workflow stays with the
 * customer and their catering manager.
 */
export function BookingsView() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)
  const [status, setStatus] = useState<StatusFilter>("all")
  const [paymentStatus, setPaymentStatus] = useState<PaymentFilter>("all")
  const [managerId, setManagerId] = useState<string>("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [sort, setSort] = useState<SortOption>("newest")
  const [page, setPage] = useState(1)

  const [detailId, setDetailId] = useState<string | null>(null)

  const managersQuery = useAdminQuery<AdminListEnvelope<AdminManager>>(
    "/managers?page=1&limit=50",
    { raw: true }
  )
  const managers = managersQuery.data?.data ?? []

  const dateRangeInvalid =
    dateFrom !== "" && dateTo !== "" && dateFrom > dateTo

  const query = buildQueryString({
    page,
    limit: ADMIN_PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    status: status === "all" ? undefined : status,
    paymentStatus: paymentStatus === "all" ? undefined : paymentStatus,
    managerId: managerId === "all" ? undefined : managerId,
    // An inverted range disables the date filter instead of hiding every row.
    eventDateFrom:
      !dateRangeInvalid && dateFrom
        ? `${dateFrom}T00:00:00.000Z`
        : undefined,
    eventDateTo:
      !dateRangeInvalid && dateTo ? `${dateTo}T23:59:59.999Z` : undefined,
    sort,
  })
  const { data, error, isLoading, refresh } = useAdminQuery<
    AdminListEnvelope<AdminBooking>
  >(`/bookings${query}`, { raw: true })

  const bookings = data?.data ?? []
  const pagination = data?.pagination ?? {
    page,
    limit: ADMIN_PAGE_SIZE,
    total: bookings.length,
    totalPages: 1,
  }
  const hasFilters =
    search.trim() !== "" ||
    status !== "all" ||
    paymentStatus !== "all" ||
    managerId !== "all" ||
    dateFrom !== "" ||
    dateTo !== "" ||
    sort !== "newest"

  function clearFilters() {
    setSearch("")
    setStatus("all")
    setPaymentStatus("all")
    setManagerId("all")
    setDateFrom("")
    setDateTo("")
    setSort("newest")
    setPage(1)
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Bookings"
        description="Monitor every catering booking across CaterPro — who booked what, for when, with which manager, and where payment stands."
        actions={
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={refresh}
            disabled={isLoading}
          >
            <RefreshCw
              aria-hidden="true"
              className={isLoading ? "size-4 animate-spin" : "size-4"}
            />
            Refresh
          </AdminButton>
        }
      />

      <InfoNotice icon={<Info aria-hidden="true" className="size-4" />}>
        <span className="font-semibold">Monitoring only.</span> Confirming or
        rejecting requests, updating event progress and cancellations are
        handled by customers and their catering managers. Payment activity is
        available on the{" "}
        <Link
          href={adminRoutes.transactions}
          className="font-semibold underline underline-offset-2"
        >
          Transactions
        </Link>{" "}
        page.
      </InfoNotice>

      <FilterToolbar>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Search" className="sm:col-span-2">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Search by booking number, customer, email or manager…"
              ariaLabel="Search bookings"
            />
          </FilterField>

          <FilterField label="Manager">
            <Select
              aria-label="Filter by catering manager"
              value={managerId}
              onChange={(event) => {
                setManagerId(event.target.value)
                setPage(1)
              }}
            >
              <option value="all">All managers</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.name}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Booking status">
            <Select
              aria-label="Filter by booking status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter)
                setPage(1)
              }}
            >
              <option value="all">All booking statuses</option>
              {BOOKING_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Payment status">
            <Select
              aria-label="Filter by payment status"
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value as PaymentFilter)
                setPage(1)
              }}
            >
              <option value="all">All payment statuses</option>
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Event date from">
            <Input
              type="date"
              aria-label="Filter by event date from"
              value={dateFrom}
              max={dateTo || undefined}
              aria-invalid={dateRangeInvalid ? true : undefined}
              onChange={(event) => {
                setDateFrom(event.target.value)
                setPage(1)
              }}
            />
          </FilterField>

          <FilterField label="Event date to">
            <Input
              type="date"
              aria-label="Filter by event date to"
              value={dateTo}
              min={dateFrom || undefined}
              aria-invalid={dateRangeInvalid ? true : undefined}
              onChange={(event) => {
                setDateTo(event.target.value)
                setPage(1)
              }}
            />
          </FilterField>

          <FilterField label="Sort by">
            <Select
              aria-label="Sort bookings"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as SortOption)
                setPage(1)
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>
        </div>

        {dateRangeInvalid ? (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-[#f2d7a4] bg-[#fdf7ea] px-3.5 py-3 text-xs leading-relaxed text-[#8a5a14]"
          >
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>
              The start date is after the end date, so the date filter isn’t
              applied. Adjust the dates to narrow the results by event date.
            </span>
          </p>
        ) : null}

        {hasFilters ? (
          <div className="mt-3 flex justify-end">
            <AdminButton variant="ghost" size="sm" onClick={clearFilters}>
              <X aria-hidden="true" className="size-3.5" />
              Clear filters
            </AdminButton>
          </div>
        ) : null}
      </FilterToolbar>

      {isLoading && !data ? (
        <TableSkeleton rows={6} columns={8} />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load bookings"
          message={error}
          onRetry={refresh}
        />
      ) : data && bookings.length === 0 ? (
        <div
          className={
            hasFilters
              ? "rounded-2xl border border-dashed border-admin-line bg-admin-cream/35"
              : undefined
          }
        >
          <EmptyState
            icon={CalendarCheck}
            title={
              hasFilters
                ? "No bookings match your filters"
                : "No bookings yet"
            }
            description={
              hasFilters
                ? "Try a different search term or widen the status, payment, manager and event date filters."
                : "Booking requests will appear here as soon as customers reserve catering packages."
            }
            action={
              hasFilters ? (
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={clearFilters}
                >
                  Clear filters
                </AdminButton>
              ) : undefined
            }
            compact={hasFilters}
          />
        </div>
      ) : data ? (
        <div aria-busy={isLoading}>
          <TableShell
            footer={
              pagination.totalPages > 1 ? (
                <Pagination
                  pagination={pagination}
                  onPageChange={setPage}
                  disabled={isLoading}
                  className="pt-0"
                />
              ) : undefined
            }
          >
            <BookingTable
              bookings={bookings}
              onView={(booking) => setDetailId(booking.id)}
            />
          </TableShell>
        </div>
      ) : null}

      <BookingDetailDialog
        bookingId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
      />
    </div>
  )
}
