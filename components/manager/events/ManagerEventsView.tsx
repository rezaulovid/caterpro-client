"use client"

import { useState } from "react"
import {
  CalendarRange,
  ChevronRight,
  Clock,
  Eye,
  FilterX,
  Info,
  MapPin,
  RefreshCw,
  SearchX,
  Users,
  Wallet,
} from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog"
import {
  FilterField,
  FilterToolbar,
  InfoNotice,
} from "@/components/admin/ui/FilterBar"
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
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/constants/admin"
import {
  EVENT_STAGE_TABS,
  MANAGER_EVENT_ACTIONS,
  MANAGER_PAGE_SIZE,
} from "@/constants/manager"
import {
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
import { updateManagerBookingStatus } from "@/services/manager/manager.service"
import type {
  AdminBooking,
  Pagination as PaginationMeta,
} from "@/types/admin"
import type { EventStage, ManagerAdvanceStatus } from "@/types/manager"

import { BookingDetailDialog } from "../bookings/BookingDetailDialog"

interface BookingListEnvelope {
  data: AdminBooking[]
  pagination?: PaginationMeta
}

function dateInputToIso(
  value: string,
  boundary: "start" | "end"
): string | undefined {
  if (!value) return undefined
  const time = boundary === "start" ? "00:00:00.000" : "23:59:59.999"
  const date = new Date(`${value}T${time}`)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

/** Returns the single permitted next status for an event, if it can advance. */
function getNextStep(booking: AdminBooking): ManagerAdvanceStatus | null {
  if (!booking.allowedActions.canUpdateStatus) return null
  const next = booking.allowedActions.nextEventStatus
  if (next === "Preparation" || next === "In Progress" || next === "Completed") {
    return MANAGER_EVENT_ACTIONS[booking.status] ? next : null
  }
  return null
}

/**
 * `/dashboard/manager/events` — confirmed events moving through the strict
 * one-step workflow: Confirmed → Preparation → In Progress → Completed. Each
 * status change asks for confirmation first; the API rejects skipped steps and
 * verifies ownership. Completing an event is what unlocks customer payment.
 */
export function ManagerEventsView() {
  const { toast } = useToast()

  const [stage, setStage] = useState<EventStage>("upcoming")
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 350)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [page, setPage] = useState(1)

  const activeTab =
    EVENT_STAGE_TABS.find((tab) => tab.id === stage) ?? EVENT_STAGE_TABS[0]

  const dateRangeInvalid = Boolean(dateFrom && dateTo && dateFrom > dateTo)
  const eventDateFrom = dateRangeInvalid
    ? undefined
    : dateInputToIso(dateFrom, "start")
  const eventDateTo = dateRangeInvalid
    ? undefined
    : dateInputToIso(dateTo, "end")

  const query = buildQueryString({
    stage,
    page,
    limit: MANAGER_PAGE_SIZE,
    search: debouncedSearch || undefined,
    eventDateFrom,
    eventDateTo,
    sort: "event-date",
  })
  const listQuery = useManagerQuery<BookingListEnvelope>(`/bookings${query}`, {
    raw: true,
  })

  const events = listQuery.data?.data ?? []
  const pagination: PaginationMeta = listQuery.data?.pagination ?? {
    page,
    limit: MANAGER_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  }

  const hasFilters =
    debouncedSearch !== "" || dateFrom !== "" || dateTo !== ""

  const clearFilters = () => {
    setSearchInput("")
    setDateFrom("")
    setDateTo("")
    setPage(1)
  }

  /* -------------------------- Status progression ------------------------- */
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [advanceTarget, setAdvanceTarget] = useState<{
    booking: AdminBooking
    nextStatus: ManagerAdvanceStatus
  } | null>(null)
  const [advancing, setAdvancing] = useState(false)

  const requestAdvance = (booking: AdminBooking) => {
    const nextStatus = getNextStep(booking)
    if (!nextStatus) {
      toast({
        title: "This event can’t be progressed",
        description:
          "Events advance one step at a time: Confirmed → Preparation → In Progress → Completed.",
        variant: "info",
      })
      return
    }
    setSelectedId(null)
    setAdvanceTarget({ booking, nextStatus })
  }

  const handleAdvance = async () => {
    if (!advanceTarget || advancing) return
    const { booking, nextStatus } = advanceTarget
    setAdvancing(true)
    try {
      await updateManagerBookingStatus(booking.id, nextStatus)
      toast({
        title:
          nextStatus === "Completed"
            ? "Event completed"
            : `Event moved to ${nextStatus}`,
        description:
          nextStatus === "Completed"
            ? `${booking.customer.name} can now pay the full ${formatTaka(booking.totalAmount)} through the payment gateway. The amount counts as revenue only after the gateway verifies it.`
            : `${booking.customer.name} has been notified that their ${booking.eventType} is now ${nextStatus}.`,
        variant: "success",
      })
      setAdvanceTarget(null)
      listQuery.refresh()
    } catch (error) {
      const message = getErrorMessage(error)
      toast({
        title: "Couldn’t update the event status",
        description: message,
        variant: "error",
      })
      setAdvanceTarget(null)
      listQuery.refresh()
    } finally {
      setAdvancing(false)
    }
  }

  const advanceAction = advanceTarget
    ? MANAGER_EVENT_ACTIONS[advanceTarget.booking.status]
    : undefined

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Events"
        title="Confirmed Events"
        description="Move accepted bookings through preparation, the event itself and completion. Status changes happen one step at a time."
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

      <InfoNotice tone="forest" icon={<Info aria-hidden="true" className="size-4" />}>
        <span className="font-semibold">Workflow:</span> Confirmed → Preparation
        → In Progress → Completed. Each step must be confirmed and cannot be
        skipped. Completing an event makes the customer eligible to pay the full
        booking amount; payment is confirmed only by the gateway.
      </InfoNotice>

      {/* Stage tabs */}
      <div className="rounded-2xl border border-admin-line bg-admin-ivory p-2 shadow-admin-card">
        <div
          role="tablist"
          aria-label="Event stage"
          className="admin-scroll flex gap-1.5 overflow-x-auto"
        >
          {EVENT_STAGE_TABS.map((tab) => {
            const active = tab.id === stage
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`manager-events-tab-${tab.id}`}
                aria-selected={active}
                aria-controls="manager-events-panel"
                onClick={() => {
                  setStage(tab.id)
                  setPage(1)
                }}
                className={cn(
                  "inline-flex min-w-fit flex-1 flex-col items-start gap-0.5 rounded-xl px-4 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between sm:gap-2",
                  active
                    ? "bg-admin-forest text-admin-ivory shadow-[0_10px_22px_-14px_rgba(25,61,50,0.9)]"
                    : "text-admin-ink hover:bg-admin-cream/70"
                )}
              >
                <span className="text-[13px] font-semibold">{tab.label}</span>
                <span
                  className={cn(
                    "text-[11px]",
                    active ? "text-admin-ivory/75" : "text-admin-muted"
                  )}
                >
                  {tab.description}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <FilterField
            label={`Search ${activeTab.label.toLowerCase()} events`}
            className="sm:col-span-2 lg:col-span-4"
          >
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value)
                setPage(1)
              }}
              placeholder="Search customer, booking number, package or event…"
              ariaLabel="Search events"
            />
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
          {activeTab.label.toLowerCase()} event
          {pagination.total === 1 ? "" : "s"}
          {hasFilters ? " match your filters" : ""}
        </p>
      </FilterToolbar>

      <div
        id="manager-events-panel"
        role="tabpanel"
        aria-labelledby={`manager-events-tab-${stage}`}
      >
        {listQuery.isLoading && !listQuery.data ? (
          <TableSkeleton rows={5} columns={8} />
        ) : listQuery.error && !listQuery.data ? (
          <ErrorState
            title="We couldn’t load your events"
            message={listQuery.error}
            onRetry={listQuery.refresh}
          />
        ) : events.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No events match your filters"
              description="Try a different search term or event date range, or clear the filters to see every event in this stage."
              action={
                <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
                  <FilterX aria-hidden="true" className="size-3.5" />
                  Clear filters
                </AdminButton>
              }
            />
          ) : (
            <EmptyState
              icon={stage === "completed" ? Wallet : CalendarRange}
              title={activeTab.emptyTitle}
              description={activeTab.emptyDescription}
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
            <table className={cn(tableClasses, "min-w-[1180px]")}>
              <thead className={theadClasses}>
                <tr>
                  <th className={thClasses}>Customer</th>
                  <th className={thClasses}>Event</th>
                  <th className={thClasses}>Event Date</th>
                  <th className={thClasses}>Location</th>
                  <th className={cn(thClasses, "text-right")}>Guests</th>
                  <th className={thClasses}>Package</th>
                  <th className={cn(thClasses, "text-right")}>Total</th>
                  <th className={thClasses}>Status</th>
                  <th className={cn(thClasses, "text-right")}>Action</th>
                </tr>
              </thead>
              <tbody>
                {events.map((booking) => {
                  const nextStatus = getNextStep(booking)
                  const nextAction = MANAGER_EVENT_ACTIONS[booking.status]
                  const canAdvance = Boolean(nextStatus && nextAction)
                  return (
                    <tr key={booking.id} className={trClasses}>
                      <td className={tdClasses}>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={booking.customer.name} size="sm" />
                          <div className="min-w-0">
                            <p
                              className="max-w-[150px] truncate text-[13px] font-semibold text-admin-ink"
                              title={booking.customer.name}
                            >
                              {booking.customer.name}
                            </p>
                            <p
                              className="max-w-[150px] truncate text-[11px] text-admin-muted"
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
                        <p
                          className="max-w-[140px] truncate font-medium text-admin-ink"
                          title={booking.eventType}
                        >
                          {booking.eventType}
                        </p>
                        <p className="mt-0.5 text-[11px] text-admin-muted">
                          {formatNumber(booking.guestCount)} guest
                          {booking.guestCount === 1 ? "" : "s"}
                        </p>
                      </td>
                      <td className={cn(tdClasses, "whitespace-nowrap")}>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock
                            aria-hidden="true"
                            className="size-3.5 text-admin-muted"
                          />
                          {formatDate(booking.eventDate)}
                        </span>
                      </td>
                      <td className={tdClasses}>
                        <span className="flex max-w-[170px] items-start gap-1.5 text-[12.5px] leading-snug text-admin-ink">
                          <MapPin
                            aria-hidden="true"
                            className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                          />
                          <span
                            className="line-clamp-2"
                            title={booking.location}
                          >
                            {booking.location}
                          </span>
                        </span>
                      </td>
                      <td
                        className={cn(
                          tdClasses,
                          "text-right whitespace-nowrap tabular-nums"
                        )}
                      >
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
                              className="max-w-[140px] truncate text-[12.5px] font-medium text-admin-ink"
                              title={booking.package.name}
                            >
                              {booking.package.name}
                            </p>
                            <p className="text-[10.5px] text-admin-muted">
                              {booking.package.category}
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
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge
                            tone={getBookingStatusTone(booking.status)}
                            dot
                          >
                            {booking.status}
                          </StatusBadge>
                          {booking.status === "Completed" ||
                          booking.paymentStatus === "Paid" ? (
                            <StatusBadge
                              tone={getPaymentStatusTone(
                                booking.paymentStatus
                              )}
                            >
                              {getPaymentStatusLabel(
                                booking.paymentStatus,
                                booking.status
                              )}
                            </StatusBadge>
                          ) : null}
                        </div>
                      </td>
                      <td className={tdClasses}>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {canAdvance && nextAction && nextStatus ? (
                            <AdminButton
                              variant={
                                nextAction.tone === "success"
                                  ? "orange"
                                  : "primary"
                              }
                              size="sm"
                              aria-label={`${nextAction.label} for ${booking.bookingNumber}`}
                              onClick={() => requestAdvance(booking)}
                            >
                              {nextAction.label}
                              <ChevronRight
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </AdminButton>
                          ) : null}
                          <AdminButton
                            variant="secondary"
                            size="sm"
                            aria-label={`View event ${booking.bookingNumber}`}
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
      </div>

      <BookingDetailDialog
        bookingId={selectedId}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        onAdvance={requestAdvance}
        actionPending={advancing}
      />

      <ConfirmDialog
        open={advanceTarget !== null}
        onOpenChange={(open) => {
          if (!open && !advancing) setAdvanceTarget(null)
        }}
        title={
          advanceAction
            ? `${advanceAction.label}?`
            : "Update event status?"
        }
        description={
          advanceTarget && advanceAction
            ? `${advanceAction.description} Event: ${advanceTarget.booking.customer.name}’s ${advanceTarget.booking.eventType} on ${formatDate(advanceTarget.booking.eventDate)} (${advanceTarget.booking.bookingNumber}).`
            : ""
        }
        confirmLabel={advanceAction?.label ?? "Confirm"}
        cancelLabel="Cancel"
        tone={advanceAction?.tone === "success" ? "success" : "default"}
        pending={advancing}
        onConfirm={() => void handleAdvance()}
      />
    </div>
  )
}
