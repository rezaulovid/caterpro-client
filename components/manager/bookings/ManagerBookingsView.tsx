"use client"

import { useState, type FormEvent } from "react"
import {
  CalendarCheck,
  CalendarClock,
  Eye,
  FilterX,
  MapPin,
  RefreshCw,
  SearchX,
  Users,
} from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog"
import {
  FilterField,
  FilterToolbar,
  InfoNotice,
} from "@/components/admin/ui/FilterBar"
import { FormError, FormField, Select, Textarea } from "@/components/admin/ui/Field"
import { Modal } from "@/components/admin/ui/Modal"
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
import { useToast } from "@/components/admin/ui/Toast"
import {
  BOOKING_STATUS_OPTIONS,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/constants/admin"
import { MANAGER_PAGE_SIZE } from "@/constants/manager"
import {
  notifyManagerBookingsChanged,
  useDebouncedValue,
  useManagerQuery,
} from "@/hooks/use-manager-api"
import {
  formatDate,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { buildQueryString, getErrorMessage } from "@/lib/manager-api"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import { cn } from "@/lib/utils"
import { decideManagerBooking } from "@/services/manager/manager.service"
import type {
  AdminBooking,
  BookingStatus,
  Pagination as PaginationMeta,
} from "@/types/admin"

import { BookingDetailDialog } from "./BookingDetailDialog"

interface BookingListEnvelope {
  data: AdminBooking[]
  pagination?: PaginationMeta
}

const REJECT_REASON_MAX = 500

/** Converts a `YYYY-MM-DD` date input into a UTC-safe ISO boundary. */
function dateInputToIso(
  value: string,
  boundary: "start" | "end"
): string | undefined {
  if (!value) return undefined
  const time = boundary === "start" ? "00:00:00.000" : "23:59:59.999"
  const date = new Date(`${value}T${time}`)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

/**
 * `/dashboard/manager/bookings` — every booking request sent to this manager.
 * Requests are reviewed with Accept / Reject (after confirmation; rejection
 * needs a reason). Prices and totals are fixed and never editable here. The
 * Express API enforces ownership and the Pending-only decision rule.
 */
export function ManagerBookingsView() {
  const { toast } = useToast()

  /* ------------------------------- Filters ------------------------------- */
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 350)
  const [status, setStatus] = useState<"all" | BookingStatus>("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [page, setPage] = useState(1)

  const dateRangeInvalid = Boolean(dateFrom && dateTo && dateFrom > dateTo)
  const eventDateFrom = dateRangeInvalid
    ? undefined
    : dateInputToIso(dateFrom, "start")
  const eventDateTo = dateRangeInvalid
    ? undefined
    : dateInputToIso(dateTo, "end")

  const query = buildQueryString({
    page,
    limit: MANAGER_PAGE_SIZE,
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    eventDateFrom,
    eventDateTo,
    sort: "newest",
  })
  const listQuery = useManagerQuery<BookingListEnvelope>(`/bookings${query}`, {
    raw: true,
  })

  const bookings = listQuery.data?.data ?? []
  const pagination: PaginationMeta = listQuery.data?.pagination ?? {
    page,
    limit: MANAGER_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  }

  const hasFilters =
    debouncedSearch !== "" ||
    status !== "all" ||
    dateFrom !== "" ||
    dateTo !== ""

  const clearFilters = () => {
    setSearchInput("")
    setStatus("all")
    setDateFrom("")
    setDateTo("")
    setPage(1)
  }

  /* ------------------------------- Actions ------------------------------- */
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [acceptTarget, setAcceptTarget] = useState<AdminBooking | null>(null)
  const [rejectTarget, setRejectTarget] = useState<AdminBooking | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [rejectError, setRejectError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionPending, setActionPending] = useState(false)

  const requestAccept = (booking: AdminBooking) => {
    setSelectedId(null)
    setActionError(null)
    setAcceptTarget(booking)
  }

  const requestReject = (booking: AdminBooking) => {
    setSelectedId(null)
    setRejectReason("")
    setRejectError(null)
    setActionError(null)
    setRejectTarget(booking)
  }

  const handleAccept = async () => {
    if (!acceptTarget || actionPending) return
    setActionPending(true)
    setActionError(null)
    try {
      await decideManagerBooking(acceptTarget.id, "accept")
      toast({
        title: "Booking request accepted",
        description: `${acceptTarget.customer.name}’s ${acceptTarget.eventType} on ${formatDate(acceptTarget.eventDate)} is now a confirmed event.`,
        variant: "success",
      })
      setAcceptTarget(null)
      listQuery.refresh()
      notifyManagerBookingsChanged()
    } catch (error) {
      const message = getErrorMessage(error)
      toast({
        title: "Couldn’t accept the request",
        description: message,
        variant: "error",
      })
      // The request may already have been handled elsewhere; resync the list.
      setAcceptTarget(null)
      listQuery.refresh()
      notifyManagerBookingsChanged()
    } finally {
      setActionPending(false)
    }
  }

  const handleReject = async (event: FormEvent) => {
    event.preventDefault()
    if (!rejectTarget || actionPending) return

    const reason = rejectReason.trim()
    if (!reason) {
      setRejectError("Please provide a reason for rejecting this request.")
      return
    }
    if (reason.length > REJECT_REASON_MAX) {
      setRejectError(
        `Reason must be ${REJECT_REASON_MAX} characters or fewer.`
      )
      return
    }

    setActionPending(true)
    setRejectError(null)
    setActionError(null)
    try {
      await decideManagerBooking(rejectTarget.id, "reject", reason)
      toast({
        title: "Booking request rejected",
        description: `${rejectTarget.customer.name} has been notified with your reason.`,
        variant: "info",
      })
      setRejectTarget(null)
      setRejectReason("")
      listQuery.refresh()
      notifyManagerBookingsChanged()
    } catch (error) {
      const message = getErrorMessage(error)
      setActionError(message)
      toast({
        title: "Couldn’t reject the request",
        description: message,
        variant: "error",
      })
    } finally {
      setActionPending(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Bookings"
        title="Booking Requests"
        description="Review every request customers have sent to your business, inspect the fixed-price breakdown and accept or reject pending requests."
        actions={
          <AdminButton
            variant="secondary"
            onClick={listQuery.refresh}
            loading={listQuery.isLoading && !!listQuery.data}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </AdminButton>
        }
      />

      <InfoNotice tone="forest" icon={<CalendarClock aria-hidden="true" className="size-4" />}>
        Accepting a pending request confirms the event and notifies the customer
        — no payment is due until you complete the event. Package prices and
        booking totals are fixed and cannot be edited in the dashboard.
      </InfoNotice>

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <FilterField
            label="Search requests"
            className="sm:col-span-2 lg:col-span-4"
          >
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value)
                setPage(1)
              }}
              placeholder="Search customer, booking number, package or event…"
              ariaLabel="Search booking requests"
            />
          </FilterField>

          <FilterField label="Status" className="lg:col-span-3">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as "all" | BookingStatus)
                setPage(1)
              }}
              aria-label="Filter by booking status"
            >
              <option value="all">All statuses</option>
              {BOOKING_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Event date from" className="lg:col-span-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value)
                setPage(1)
              }}
              aria-label="Event date from"
              style={{ colorScheme: "light" }}
              className="h-10 w-full rounded-xl border border-admin-line bg-admin-ivory px-3 text-sm text-admin-ink outline-none transition-[border-color,box-shadow] focus:border-admin-forest/45 focus:ring-4 focus:ring-admin-forest/10"
            />
          </FilterField>

          <FilterField label="Event date to" className="lg:col-span-2">
            <input
              type="date"
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value)
                setPage(1)
              }}
              aria-label="Event date to"
              style={{ colorScheme: "light" }}
              className="h-10 w-full rounded-xl border border-admin-line bg-admin-ivory px-3 text-sm text-admin-ink outline-none transition-[border-color,box-shadow] focus:border-admin-forest/45 focus:ring-4 focus:ring-admin-forest/10"
            />
          </FilterField>

          <div className="flex items-end lg:col-span-1 lg:justify-end">
            <AdminButton
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              disabled={!hasFilters}
              aria-label="Clear all filters"
              title="Clear filters"
              className="w-full lg:w-auto"
            >
              <FilterX aria-hidden="true" className="size-4" />
              <span className="lg:hidden">Clear filters</span>
            </AdminButton>
          </div>
        </div>

        {dateRangeInvalid ? (
          <p role="alert" className="mt-3 text-xs font-medium text-admin-danger">
            The start date must be on or before the end date. The date filter is
            paused until the range is corrected.
          </p>
        ) : null}

        <p className="mt-3 text-xs text-admin-muted">
          <span className="font-semibold text-admin-ink">
            {formatNumber(pagination.total)}
          </span>{" "}
          booking request{pagination.total === 1 ? "" : "s"}
          {hasFilters ? " match your filters" : " in total"}
        </p>
      </FilterToolbar>

      {listQuery.isLoading && !listQuery.data ? (
        <TableSkeleton rows={6} columns={7} />
      ) : listQuery.error && !listQuery.data ? (
        <ErrorState
          title="We couldn’t load your booking requests"
          message={listQuery.error}
          onRetry={listQuery.refresh}
        />
      ) : bookings.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No booking requests match your filters"
            description="Try a different search term, status or event date range."
            action={
              <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
                <FilterX aria-hidden="true" className="size-3.5" />
                Clear filters
              </AdminButton>
            }
          />
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title="No booking requests yet"
            description="When a customer requests one of your packages, it will appear here for you to accept or reject."
          />
        )
      ) : (
        <TableShell
          footer={
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={listQuery.isLoading}
              className="pt-0"
            />
          }
        >
          <table className={cn(tableClasses, "min-w-[1120px]")}>
            <thead className={theadClasses}>
              <tr>
                <th className={thClasses}>Customer</th>
                <th className={thClasses}>Event</th>
                <th className={thClasses}>Location</th>
                <th className={cn(thClasses, "text-right")}>Guests</th>
                <th className={thClasses}>Package</th>
                <th className={cn(thClasses, "text-right")}>Total</th>
                <th className={thClasses}>Status</th>
                <th className={cn(thClasses, "text-right")}>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => {
                const pending = booking.status === "Pending"
                const canDecide =
                  pending && booking.allowedActions.canDecide
                return (
                  <tr key={booking.id} className={trClasses}>
                    <td className={tdClasses}>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={booking.customer.name} size="sm" />
                        <div className="min-w-0">
                          <p
                            className="max-w-[160px] truncate text-[13px] font-semibold text-admin-ink"
                            title={booking.customer.name}
                          >
                            {booking.customer.name}
                          </p>
                          <p
                            className="max-w-[160px] truncate text-[11px] text-admin-muted"
                            title={booking.customer.email}
                          >
                            {booking.customer.email}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-admin-muted">
                            {booking.bookingNumber}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={tdClasses}>
                      <p className="max-w-[150px] truncate font-medium text-admin-ink" title={booking.eventType}>
                        {booking.eventType}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] whitespace-nowrap text-admin-muted">
                        <CalendarClock
                          aria-hidden="true"
                          className="size-3.5"
                        />
                        {formatDate(booking.eventDate)}
                      </p>
                    </td>
                    <td className={tdClasses}>
                      <span className="flex max-w-[180px] items-start gap-1.5 text-[12.5px] leading-snug text-admin-ink">
                        <MapPin
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                        />
                        <span className="line-clamp-2" title={booking.location}>
                          {booking.location}
                        </span>
                      </span>
                    </td>
                    <td className={cn(tdClasses, "text-right whitespace-nowrap tabular-nums")}>
                      <span className="inline-flex items-center gap-1">
                        <Users
                          aria-hidden="true"
                          className="size-3.5 text-admin-muted"
                        />
                        {formatNumber(booking.guestCount)}
                      </span>
                    </td>
                    <td className={tdClasses}>
                      <div className="flex items-center gap-2.5">
                        <Thumbnail
                          src={booking.package.image}
                          alt={booking.package.name}
                          className="size-9 rounded-lg"
                        />
                        <div className="min-w-0">
                          <p
                            className="max-w-[150px] truncate text-[12.5px] font-medium text-admin-ink"
                            title={booking.package.name}
                          >
                            {booking.package.name}
                          </p>
                          <p className="text-[10.5px] text-admin-muted">
                            {formatTaka(booking.package.pricePerPerson)} / person
                          </p>
                        </div>
                      </div>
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
                      <div className="space-y-1">
                        <StatusBadge
                          tone={getBookingStatusTone(booking.status)}
                          dot
                        >
                          {booking.status}
                        </StatusBadge>
                        <p className="text-[10.5px] text-admin-muted">
                          Payment:{" "}
                          <span
                            className={cn(
                              "font-semibold",
                              booking.paymentStatus === "Paid"
                                ? "text-[#116b44]"
                                : getPaymentStatusTone(booking.paymentStatus) ===
                                    "warning"
                                  ? "text-[#8a5a14]"
                                  : "text-admin-muted"
                            )}
                          >
                            {getPaymentStatusLabel(
                              booking.paymentStatus,
                              booking.status
                            )}
                          </span>
                        </p>
                      </div>
                    </td>
                    <td className={tdClasses}>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {canDecide ? (
                          <>
                            <AdminButton
                              variant="primary"
                              size="sm"
                              aria-label={`Accept ${booking.bookingNumber}`}
                              onClick={() => requestAccept(booking)}
                            >
                              Accept
                            </AdminButton>
                            <AdminButton
                              variant="danger-soft"
                              size="sm"
                              aria-label={`Reject ${booking.bookingNumber}`}
                              onClick={() => requestReject(booking)}
                            >
                              Reject
                            </AdminButton>
                          </>
                        ) : null}
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          aria-label={`View booking ${booking.bookingNumber}`}
                          onClick={() => setSelectedId(booking.id)}
                        >
                          <Eye aria-hidden="true" className="size-3.5" />
                          View
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableShell>
      )}

      <BookingDetailDialog
        bookingId={selectedId}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        onAccept={requestAccept}
        onReject={requestReject}
      />

      {/* Accept confirmation */}
      <ConfirmDialog
        open={acceptTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionPending) {
            setAcceptTarget(null)
            setActionError(null)
          }
        }}
        title="Accept this booking request?"
        description={
          acceptTarget
            ? `${acceptTarget.customer.name}’s ${acceptTarget.eventType} on ${formatDate(acceptTarget.eventDate)} for ${formatNumber(acceptTarget.guestCount)} guest${acceptTarget.guestCount === 1 ? "" : "s"} (${formatTaka(acceptTarget.totalAmount)}) will be confirmed. The customer will be notified that no payment is due until the event is completed.`
            : ""
        }
        confirmLabel="Accept Request"
        cancelLabel="Not Yet"
        tone="success"
        pending={actionPending}
        onConfirm={() => void handleAccept()}
      />
      {/* Reject with reason */}
      <Modal
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionPending) {
            setRejectTarget(null)
            setRejectError(null)
            setActionError(null)
          }
        }}
        title="Reject booking request"
        description={
          rejectTarget
            ? `Let ${rejectTarget.customer.name} know why their ${rejectTarget.eventType} request for ${formatDate(rejectTarget.eventDate)} can’t be accepted. The reason is shared with the customer.`
            : undefined
        }
        size="md"
        footer={
          <>
            <AdminButton
              variant="secondary"
              disabled={actionPending}
              onClick={() => {
                setRejectTarget(null)
                setRejectError(null)
                setActionError(null)
              }}
            >
              Cancel
            </AdminButton>
            <AdminButton
              type="submit"
              form="manager-reject-booking-form"
              variant="danger"
              loading={actionPending}
            >
              Reject Request
            </AdminButton>
          </>
        }
      >
        <form
          id="manager-reject-booking-form"
          onSubmit={handleReject}
          noValidate
          className="space-y-4"
        >
          {actionError ? <FormError message={actionError} /> : null}
          <FormField
            label="Reason for rejection"
            htmlFor="manager-reject-reason"
            required
            error={rejectError}
            hint={`${rejectReason.trim().length}/${REJECT_REASON_MAX} characters. This is included in the customer’s notification.`}
          >
            <Textarea
              id="manager-reject-reason"
              value={rejectReason}
              onChange={(event) => {
                setRejectReason(event.target.value)
                if (rejectError) setRejectError(null)
              }}
              placeholder="e.g. We’re already fully booked on that date. Please choose another date."
              rows={4}
              maxLength={REJECT_REASON_MAX}
              disabled={actionPending}
              aria-invalid={Boolean(rejectError)}
              autoFocus
            />
          </FormField>
          {rejectTarget ? (
            <p className="text-xs text-admin-muted">
              This action cannot be undone. The request will move to{" "}
              <span className="font-semibold text-admin-ink">Rejected</span>.
            </p>
          ) : null}
        </form>
      </Modal>
    </div>
  )
}
