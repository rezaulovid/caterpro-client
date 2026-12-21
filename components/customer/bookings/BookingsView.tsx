"use client"

import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import {
  CalendarCheck,
  CalendarX2,
  CreditCard,
  Eye,
  RotateCcw,
  SearchX,
  UtensilsCrossed,
  XCircle,
} from "lucide-react"

import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import { Select } from "@/components/admin/ui/Field"
import { FilterField, FilterToolbar } from "@/components/admin/ui/FilterBar"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { Pagination } from "@/components/admin/ui/Pagination"
import { SearchInput } from "@/components/admin/ui/SearchInput"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import {
  TableShell,
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "@/components/admin/ui/Table"
import { Thumbnail } from "@/components/admin/ui/Thumbnail"
import {
  BOOKING_SORT_OPTIONS,
  BOOKING_STATUS_OPTIONS,
  CUSTOMER_BOOKING_PAGE_SIZE,
  customerBookingDetailsRoute,
  customerRoutes,
  getBookingStatusTone,
  getPaymentStatusTone,
  PAYMENT_STATUS_OPTIONS,
  type BookingSort,
} from "@/constants/customer"
import { useDebouncedValue } from "@/hooks/use-admin-api"
import { useCustomerPagination } from "@/hooks/use-customer-pagination"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { useInitiatePayment } from "@/hooks/use-initiate-payment"
import { formatDate, formatNumber, formatTaka } from "@/lib/admin-format"
import { buildCustomerQueryString } from "@/lib/customer-api"
import { getBookingStageLabel } from "@/lib/customer-format"
import {
  canPayCustomerBooking,
  getPaymentStatusLabel,
} from "@/lib/payment-format"
import type {
  BookingStatus,
  CustomerBooking,
  CustomerListEnvelope,
  PaymentStatus,
} from "@/types/customer"
import { cn } from "@/lib/utils"

import { CancelBookingDialog } from "./CancelBookingDialog"

export interface BookingsViewProps {
  /** Optional search term (for example from the header quick search). */
  initialSearch?: string
}

/**
 * My Bookings: every booking owned by the signed-in customer with search,
 * booking-status and payment-status filters, sorting, pagination, detail
 * links, Pending cancellation and full payment after completion.
 */
export function BookingsView({ initialSearch = "" }: BookingsViewProps) {
  const [searchInput, setSearchInput] = useState(initialSearch)
  const debouncedSearch = useDebouncedValue(searchInput, 350)
  const [statusFilter, setStatusFilter] = useState<"" | BookingStatus>("")
  const [paymentFilter, setPaymentFilter] = useState<"" | PaymentStatus>("")
  const [sort, setSort] = useState<BookingSort>("newest")

  const [cancelTarget, setCancelTarget] = useState<CustomerBooking | null>(
    null
  )
  const resultsRef = useRef<HTMLDivElement>(null)
  const { payNow, pendingBookingId } = useInitiatePayment()

  // Any filter change produces a new key, which derives page 1 automatically.
  const [page, setPage] = useCustomerPagination(
    `${debouncedSearch}\u0000${statusFilter}\u0000${paymentFilter}\u0000${sort}`
  )

  const trimmedSearch = debouncedSearch.trim()
  const path = useMemo(
    () =>
      `/bookings${buildCustomerQueryString({
        page,
        limit: CUSTOMER_BOOKING_PAGE_SIZE,
        sort,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
        search: trimmedSearch || undefined,
      })}`,
    [page, sort, statusFilter, paymentFilter, trimmedSearch]
  )

  const bookingsQuery = useCustomerQuery<
    CustomerListEnvelope<CustomerBooking>
  >(path, { raw: true })

  const bookings = bookingsQuery.data?.data ?? []
  const pagination = bookingsQuery.data?.pagination ?? {
    page,
    limit: CUSTOMER_BOOKING_PAGE_SIZE,
    total: bookings.length,
    totalPages: bookings.length > 0 ? 1 : 0,
  }
  const hasFilters = Boolean(trimmedSearch || statusFilter || paymentFilter)
  const isInitialLoading =
    bookingsQuery.isLoading && bookingsQuery.data === null

  const clearFilters = () => {
    setSearchInput("")
    setStatusFilter("")
    setPaymentFilter("")
    setSort("newest")
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const handleCancelled = (updated: CustomerBooking) => {
    // When filtering for Pending requests, the cancelled row no longer
    // belongs in the list, so refetch instead of patching locally.
    if (statusFilter === "Pending") {
      bookingsQuery.refresh()
      return
    }
    bookingsQuery.setData((previous) =>
      previous
        ? {
            ...previous,
            data: previous.data.map((item) =>
              item.id === updated.id ? updated : item
            ),
          }
        : previous
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Bookings"
        title="Your catering requests & events"
        description="Search and filter every booking you’ve requested, follow each event’s progress, cancel a pending request or pay in full once an event is completed."
        actions={
          <Link
            href={customerRoutes.packages}
            className={cn(adminButtonVariants({ variant: "primary", size: "md" }))}
          >
            <UtensilsCrossed aria-hidden="true" className="size-4" />
            Explore Packages
          </Link>
        }
      />

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,0.72fr))]">
          <FilterField label="Search bookings">
            <SearchInput
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Booking ID, package or event type…"
              ariaLabel="Search your bookings"
            />
          </FilterField>
          <FilterField label="Booking status">
            <Select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "" | BookingStatus)
              }
              aria-label="Filter by booking status"
            >
              <option value="">All statuses</option>
              {BOOKING_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Payment status">
            <Select
              value={paymentFilter}
              onChange={(event) =>
                setPaymentFilter(event.target.value as "" | PaymentStatus)
              }
              aria-label="Filter by payment status"
            >
              <option value="">All payments</option>
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Sort by">
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as BookingSort)}
              aria-label="Sort bookings"
            >
              {BOOKING_SORT_OPTIONS.map((option) => (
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
              "Loading your bookings…"
            ) : bookingsQuery.error ? (
              "Bookings unavailable"
            ) : (
              <>
                <span className="font-semibold text-admin-ink">
                  {formatNumber(pagination.total)}
                </span>{" "}
                booking{pagination.total === 1 ? "" : "s"}
                {hasFilters ? " match your filters" : " in total"}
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

        {bookingsQuery.error ? (
          <ErrorState
            title="We couldn’t load your bookings"
            message={bookingsQuery.error}
            onRetry={bookingsQuery.refresh}
          />
        ) : isInitialLoading ? (
          <TableSkeleton rows={6} columns={8} />
        ) : bookings.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No bookings match your filters"
              description="Try a different booking ID, package name, status or payment status — or clear the filters to see all of your bookings."
              className="bg-admin-ivory"
              action={
                <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  Clear filters
                </AdminButton>
              }
            />
          ) : (
            <EmptyState
              icon={CalendarX2}
              title="You haven’t booked a caterer yet"
              description="Explore published catering packages and send your first booking request. You only pay after your event is completed."
              className="bg-admin-ivory"
              action={
                <Link
                  href={customerRoutes.packages}
                  className={cn(
                    adminButtonVariants({ variant: "primary", size: "sm" })
                  )}
                >
                  <UtensilsCrossed aria-hidden="true" className="size-3.5" />
                  Explore Packages
                </Link>
              }
            />
          )
        ) : (
          <TableShell
            footer={
              pagination.totalPages > 1 ? (
                <Pagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                  disabled={bookingsQuery.isLoading}
                />
              ) : undefined
            }
          >
            <table className={cn(tableClasses, "min-w-[1220px]")}>
              <thead className={theadClasses}>
                <tr>
                  <th className={thClasses}>Booking</th>
                  <th className={thClasses}>Package</th>
                  <th className={thClasses}>Catering Manager</th>
                  <th className={thClasses}>Event</th>
                  <th className={cn(thClasses, "text-right")}>Total Amount</th>
                  <th className={thClasses}>Booking Status</th>
                  <th className={thClasses}>Payment Status</th>
                  <th className={cn(thClasses, "text-right")}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const isPayingThis = pendingBookingId === booking.id
                  const canPay = canPayCustomerBooking(booking)
                  return (
                    <tr key={booking.id} className={trClasses}>
                      <td className={tdClasses}>
                        <p className="text-[13px] font-semibold whitespace-nowrap text-admin-ink">
                          {booking.bookingNumber}
                        </p>
                        <p className="mt-0.5 text-[11px] whitespace-nowrap text-admin-muted">
                          Requested {formatDate(booking.createdAt)}
                        </p>
                      </td>
                      <td className={tdClasses}>
                        <div className="flex items-center gap-3">
                          <Thumbnail
                            src={booking.package.image}
                            alt={`${booking.package.name} catering package`}
                            className="size-11 rounded-xl"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate text-[13px] font-medium text-admin-ink">
                              {booking.package.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-admin-muted">
                              {booking.package.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={tdClasses}>
                        <p className="text-[13px] font-medium text-admin-ink">
                          {booking.manager.name}
                        </p>
                      </td>
                      <td className={tdClasses}>
                        <p className="text-[13px] font-medium whitespace-nowrap text-admin-ink">
                          {formatDate(booking.eventDate)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-admin-muted">
                          {formatNumber(booking.guestCount)} guests ·{" "}
                          {booking.eventType}
                        </p>
                      </td>
                      <td
                        className={cn(
                          tdClasses,
                          "text-right font-semibold whitespace-nowrap tabular-nums"
                        )}
                      >
                        {formatTaka(booking.totalAmount)}
                      </td>
                      <td className={tdClasses}>
                        <StatusBadge
                          tone={getBookingStatusTone(booking.status)}
                          dot
                        >
                          {booking.status}
                        </StatusBadge>
                        <p className="mt-1 text-[11px] whitespace-nowrap text-admin-muted">
                          {getBookingStageLabel(booking.status)}
                        </p>
                      </td>
                      <td className={tdClasses}>
                        <StatusBadge
                          tone={getPaymentStatusTone(booking.paymentStatus)}
                        >
                          {getPaymentStatusLabel(
                            booking.paymentStatus,
                            booking.status
                          )}
                        </StatusBadge>
                      </td>
                      <td className={tdClasses}>
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={customerBookingDetailsRoute(booking.id)}
                            aria-label={`View booking ${booking.bookingNumber}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-admin-line bg-admin-ivory px-2.5 text-xs font-semibold text-admin-ink transition-colors hover:bg-admin-cream focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            View
                          </Link>
                          {canPay ? (
                            <AdminButton
                              size="sm"
                              variant="orange"
                              loading={isPayingThis}
                              disabled={
                                pendingBookingId !== null && !isPayingThis
                              }
                              onClick={() =>
                                void payNow(
                                  booking.id,
                                  booking.bookingNumber
                                )
                              }
                              aria-label={`${booking.paymentStatus === "Failed" ? "Retry payment" : "Pay now"} for booking ${booking.bookingNumber}`}
                            >
                              {!isPayingThis ? (
                                <CreditCard
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              ) : null}
                              {isPayingThis
                                ? "Starting…"
                                : booking.paymentStatus === "Failed"
                                  ? "Retry Payment"
                                  : "Pay Now"}
                            </AdminButton>
                          ) : null}
                          {booking.allowedActions.canCancel ? (
                            <AdminButton
                              size="sm"
                              variant="danger-soft"
                              onClick={() => setCancelTarget(booking)}
                              aria-label={`Cancel booking ${booking.bookingNumber}`}
                            >
                              <XCircle
                                aria-hidden="true"
                                className="size-3.5"
                              />
                              Cancel
                            </AdminButton>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableShell>
        )}

        {bookings.length > 0 && !hasFilters ? (
          <p className="flex items-center gap-2 text-xs text-admin-muted">
            <CalendarCheck aria-hidden="true" className="size-3.5" />
            Only pending requests can be cancelled. Full payment unlocks once the
            event is marked Completed.
          </p>
        ) : null}
      </div>

      {cancelTarget ? (
        <CancelBookingDialog
          key={cancelTarget.id}
          booking={cancelTarget}
          open
          onOpenChange={(open) => {
            if (!open) setCancelTarget(null)
          }}
          onCancelled={handleCancelled}
        />
      ) : null}
    </div>
  )
}
