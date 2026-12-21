"use client"

import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import {
  ArrowUpRight,
  CalendarCheck,
  CreditCard,
  Eye,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  SearchX,
  ShieldCheck,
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
  Skeleton,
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
  CUSTOMER_PAYMENT_PAGE_SIZE,
  customerBookingDetailsRoute,
  customerRoutes,
  getBookingStatusTone,
  getPaymentStatusTone,
  getTransactionStatusTone,
  PAYMENT_SORT_OPTIONS,
  TRANSACTION_STATUS_OPTIONS,
  type PaymentSort,
} from "@/constants/customer"
import { useDebouncedValue } from "@/hooks/use-admin-api"
import { useCustomerPagination } from "@/hooks/use-customer-pagination"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { useInitiatePayment } from "@/hooks/use-initiate-payment"
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { buildCustomerQueryString } from "@/lib/customer-api"
import { getPaymentMethodLabel } from "@/lib/customer-format"
import {
  canPayCustomerBooking,
  getPaymentStatusLabel,
} from "@/lib/payment-format"
import type {
  CustomerBooking,
  CustomerListEnvelope,
  CustomerTransaction,
  TransactionStatus,
} from "@/types/customer"
import { cn } from "@/lib/utils"

import { PaymentDetailDialog } from "./PaymentDetailDialog"

/* -------------------------------------------------------------------------- */
/* Payments due (completed events awaiting full payment)                      */
/* -------------------------------------------------------------------------- */

interface PaymentsDuePanelProps {
  bookings: readonly CustomerBooking[]
  isLoading: boolean
  error: string | null
  onRetry: () => void
  payNow: (bookingId: string, bookingNumber?: string) => Promise<void>
  pendingBookingId: string | null
}

function PaymentsDuePanel({
  bookings,
  isLoading,
  error,
  onRetry,
  payNow,
  pendingBookingId,
}: PaymentsDuePanelProps) {
  return (
    <section
      aria-label="Payments due"
      className="rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-admin-orange-soft text-admin-orange">
            <CreditCard aria-hidden="true" className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[1.15rem] leading-snug font-semibold text-admin-ink">
              Payments Due
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-admin-muted sm:text-[13px]">
              Completed events waiting for their full payment. CaterPro only
              collects the complete booking amount, after the event is done.
            </p>
          </div>
        </div>
        <AdminButton
          variant="ghost"
          size="icon-sm"
          aria-label="Refresh payments due"
          title="Refresh payments due"
          disabled={isLoading}
          onClick={onRetry}
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-3.5", isLoading && "animate-spin")}
          />
        </AdminButton>
      </header>

      <div className="px-5 pt-4 pb-5 sm:px-6">
        {error ? (
          <ErrorState
            compact
            title="We couldn’t check your pending payments"
            message={error}
            onRetry={onRetry}
          />
        ) : isLoading ? (
          <div
            className="space-y-3"
            role="status"
            aria-label="Loading payments due"
          >
            {[0, 1].map((row) => (
              <div
                key={row}
                className="flex items-center gap-4 rounded-xl border border-admin-line p-4"
              >
                <Skeleton className="size-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-3 w-64 max-w-full" />
                </div>
                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            ))}
            <span className="sr-only">Loading…</span>
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No payments are due right now"
            description="When one of your events is marked Completed, the full payment option will appear here and in My Bookings."
            compact
          />
        ) : (
          <ul className="space-y-3">
            {bookings.map((booking) => {
              const isPayingThis = pendingBookingId === booking.id
              const canPay = canPayCustomerBooking(booking)
              return (
                <li
                  key={booking.id}
                  className="flex flex-col gap-4 rounded-xl border border-admin-line bg-admin-cream/25 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <Thumbnail
                      src={booking.package.image}
                      alt={`${booking.package.name} catering package`}
                      className="size-12 rounded-xl"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-admin-ink">
                          {booking.package.name}
                        </p>
                        <StatusBadge
                          tone={getPaymentStatusTone(booking.paymentStatus)}
                        >
                          {getPaymentStatusLabel(
                            booking.paymentStatus,
                            booking.status
                          )}
                        </StatusBadge>
                        <StatusBadge tone={getBookingStatusTone(booking.status)}>
                          {booking.status}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-xs text-admin-muted">
                        {booking.bookingNumber} · Event{" "}
                        {formatDate(booking.eventDate)} ·{" "}
                        {formatNumber(booking.guestCount)} guests
                      </p>
                      <p className="mt-1 text-xs text-admin-muted">
                        Catering Manager: {booking.manager.name}
                      </p>
                      <p className="mt-1.5 font-display text-base leading-none font-bold text-admin-forest">
                        {formatTaka(booking.totalAmount)}
                        <span className="ml-1.5 font-sans text-[11px] font-medium text-admin-muted">
                          full amount due
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      href={customerBookingDetailsRoute(booking.id)}
                      className={cn(
                        adminButtonVariants({ variant: "secondary", size: "sm" })
                      )}
                    >
                      <Eye aria-hidden="true" className="size-3.5" />
                      View Booking
                    </Link>
                    {canPay ? (
                      <AdminButton
                        variant="orange"
                        size="sm"
                        loading={isPayingThis}
                        disabled={
                          pendingBookingId !== null && !isPayingThis
                        }
                        onClick={() =>
                          void payNow(booking.id, booking.bookingNumber)
                        }
                      >
                        {!isPayingThis ? (
                          <CreditCard aria-hidden="true" className="size-3.5" />
                        ) : null}
                        {isPayingThis
                          ? "Starting…"
                          : booking.paymentStatus === "Failed"
                            ? "Retry Payment"
                            : "Pay Now"}
                      </AdminButton>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Payments view                                                              */
/* -------------------------------------------------------------------------- */

export interface PaymentsViewProps {
  /** Optional search term (for example from the header quick search). */
  initialSearch?: string
}

/**
 * My Payments: every transaction owned by the signed-in customer plus the
 * completed events that still need their full payment. Payment statuses are
 * read-only here — only verified backend gateway callbacks change them.
 */
export function PaymentsView({ initialSearch = "" }: PaymentsViewProps) {
  const [searchInput, setSearchInput] = useState(initialSearch)
  const debouncedSearch = useDebouncedValue(searchInput, 350)
  const [statusFilter, setStatusFilter] = useState<"" | TransactionStatus>("")
  const [sort, setSort] = useState<PaymentSort>("newest")
  const [detailId, setDetailId] = useState<string | null>(null)

  const resultsRef = useRef<HTMLDivElement>(null)
  const { payNow, pendingBookingId } = useInitiatePayment()

  // Any filter change produces a new key, which derives page 1 automatically.
  const [page, setPage] = useCustomerPagination(
    `${debouncedSearch}\u0000${statusFilter}\u0000${sort}`
  )

  const trimmedSearch = debouncedSearch.trim()
  const paymentsPath = useMemo(
    () =>
      `/payments${buildCustomerQueryString({
        page,
        limit: CUSTOMER_PAYMENT_PAGE_SIZE,
        sort,
        status: statusFilter || undefined,
        search: trimmedSearch || undefined,
      })}`,
    [page, sort, statusFilter, trimmedSearch]
  )
  const paymentsQuery = useCustomerQuery<
    CustomerListEnvelope<CustomerTransaction>
  >(paymentsPath, { raw: true })
  const awaitingQuery = useCustomerQuery<CustomerListEnvelope<CustomerBooking>>(
    "/bookings?awaitingPayment=true&limit=100&sort=event-date",
    { raw: true }
  )

  const payments = paymentsQuery.data?.data ?? []
  const pagination = paymentsQuery.data?.pagination ?? {
    page,
    limit: CUSTOMER_PAYMENT_PAGE_SIZE,
    total: payments.length,
    totalPages: payments.length > 0 ? 1 : 0,
  }
  const awaitingBookings = awaitingQuery.data?.data ?? []
  const hasFilters = Boolean(trimmedSearch || statusFilter)
  const isInitialLoading = paymentsQuery.isLoading && paymentsQuery.data === null

  const clearFilters = () => {
    setSearchInput("")
    setStatusFilter("")
    setSort("newest")
  }

  const refreshAll = () => {
    paymentsQuery.refresh()
    awaitingQuery.refresh()
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Payments"
        title="Payments & receipts"
        description="Review every payment attempt for your bookings. Full payment unlocks after an event is completed and is verified securely through SSLCommerz."
        actions={
          <>
            <AdminButton variant="secondary" size="md" onClick={refreshAll}>
              <RefreshCw
                aria-hidden="true"
                className={cn(
                  "size-4",
                  (paymentsQuery.isLoading || awaitingQuery.isLoading) &&
                    "animate-spin"
                )}
              />
              Refresh
            </AdminButton>
            <Link
              href={customerRoutes.bookings}
              className={cn(
                adminButtonVariants({ variant: "primary", size: "md" })
              )}
            >
              <CalendarCheck aria-hidden="true" className="size-4" />
              My Bookings
            </Link>
          </>
        }
      />

      <PaymentsDuePanel
        bookings={awaitingBookings}
        isLoading={awaitingQuery.isLoading && !awaitingQuery.data}
        error={awaitingQuery.error}
        onRetry={awaitingQuery.refresh}
        payNow={payNow}
        pendingBookingId={pendingBookingId}
      />

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,0.72fr))]">
          <FilterField label="Search payments">
            <SearchInput
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Transaction ID or booking number…"
              ariaLabel="Search your payments"
            />
          </FilterField>
          <FilterField label="Payment status">
            <Select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "" | TransactionStatus)
              }
              aria-label="Filter by payment status"
            >
              <option value="">All statuses</option>
              {TRANSACTION_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Sort by">
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as PaymentSort)}
              aria-label="Sort payments"
            >
              {PAYMENT_SORT_OPTIONS.map((option) => (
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
              "Loading your payments…"
            ) : paymentsQuery.error ? (
              "Payments unavailable"
            ) : (
              <>
                <span className="font-semibold text-admin-ink">
                  {formatNumber(pagination.total)}
                </span>{" "}
                transaction{pagination.total === 1 ? "" : "s"}
                {hasFilters ? " match your filters" : " recorded"}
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

        {paymentsQuery.error ? (
          <ErrorState
            title="We couldn’t load your payments"
            message={paymentsQuery.error}
            onRetry={paymentsQuery.refresh}
          />
        ) : isInitialLoading ? (
          <TableSkeleton rows={6} columns={8} />
        ) : payments.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No payments match your filters"
              description="Try a different transaction ID, booking number, status or sort order — or clear the filters to see every payment."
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
              icon={ReceiptText}
              title="No payments yet"
              description="Payments become available after your event is marked Completed. Once you pay the full amount through SSLCommerz, every verified transaction will be listed here."
              className="bg-admin-ivory"
              action={
                <Link
                  href={customerRoutes.bookings}
                  className={cn(
                    adminButtonVariants({ variant: "primary", size: "sm" })
                  )}
                >
                  <CalendarCheck aria-hidden="true" className="size-3.5" />
                  Go to My Bookings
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
                  disabled={paymentsQuery.isLoading}
                />
              ) : undefined
            }
          >
            <table className={cn(tableClasses, "min-w-[1280px]")}>
              <thead className={theadClasses}>
                <tr>
                  <th className={thClasses}>Booking ID</th>
                  <th className={thClasses}>Package Name</th>
                  <th className={cn(thClasses, "text-right")}>Amount</th>
                  <th className={thClasses}>Payment Method</th>
                  <th className={thClasses}>Transaction ID</th>
                  <th className={thClasses}>Payment Date</th>
                  <th className={thClasses}>Payment Status</th>
                  <th className={cn(thClasses, "text-right")}>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((transaction) => (
                  <tr key={transaction.id} className={trClasses}>
                    <td className={tdClasses}>
                      <Link
                        href={customerBookingDetailsRoute(transaction.bookingId)}
                        className="inline-flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap text-admin-forest hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-forest"
                      >
                        {transaction.bookingNumber}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3.5"
                        />
                      </Link>
                    </td>
                    <td className={tdClasses}>
                      <p className="max-w-[200px] truncate text-[13px] font-medium text-admin-ink">
                        {transaction.packageName ?? "View booking for details"}
                      </p>
                    </td>
                    <td
                      className={cn(
                        tdClasses,
                        "text-right font-semibold whitespace-nowrap tabular-nums"
                      )}
                    >
                      {formatTaka(transaction.amount)}
                      <span className="ml-1 text-[10.5px] font-medium text-admin-muted">
                        {transaction.currency}
                      </span>
                    </td>
                    <td className={cn(tdClasses, "whitespace-nowrap")}>
                      {getPaymentMethodLabel(transaction.paymentMethod)}
                    </td>
                    <td className={tdClasses}>
                      <p className="max-w-[170px] text-xs font-semibold break-all text-admin-ink">
                        {transaction.transactionId}
                      </p>
                    </td>
                    <td className={tdClasses}>
                      <p className="text-[13px] font-medium whitespace-nowrap text-admin-ink">
                        {formatDateTime(
                          transaction.paidAt ?? transaction.createdAt
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-admin-muted">
                        {transaction.paidAt
                          ? "Paid on"
                          : `Initiated ${formatDate(transaction.createdAt)}`}
                      </p>
                    </td>
                    <td className={tdClasses}>
                      <StatusBadge
                        tone={getTransactionStatusTone(transaction.status)}
                        dot
                      >
                        {getPaymentStatusLabel(transaction.status)}
                      </StatusBadge>
                      {transaction.status === "Failed" &&
                      transaction.failureReason ? (
                        <p className="mt-1 max-w-[240px] text-[11px] leading-snug text-admin-muted">
                          {transaction.failureReason}
                        </p>
                      ) : null}
                    </td>
                    <td className={tdClasses}>
                      <div className="flex justify-end">
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          aria-label={`View transaction ${transaction.transactionId}`}
                          onClick={() => setDetailId(transaction.id)}
                        >
                          <Eye aria-hidden="true" className="size-3.5" />
                          View Details
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
        )}

        <p className="flex items-start gap-2 rounded-2xl border border-admin-forest/15 bg-admin-forest-soft/60 px-4 py-3.5 text-xs leading-relaxed text-admin-forest">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          <span>
            Payments are only accepted after an event is{" "}
            <span className="font-semibold">Completed</span>, and only for the
            full booking amount — no advance, partial or manual status changes.
            Every transaction is created by the CaterPro server, verified with
            SSLCommerz and protected against duplicate payment.
          </span>
        </p>
      </div>
      <PaymentDetailDialog
        transactionId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
      />
    </div>
  )
}
