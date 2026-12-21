"use client"

import { useState } from "react"
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Check,
  ClipboardList,
  CreditCard,
  History,
  Info,
  MapPin,
  ReceiptText,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import {
  getBookingStatusTone,
  getPaymentStatusTone,
  getTransactionStatusTone,
} from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import {
  createBookingIssue,
  updateBookingIssue,
} from "@/services/admin/admin.service"
import type {
  AdminBooking,
  BookingIssueStatus,
  BookingIssueType,
  BookingStatus,
} from "@/types/admin"
import { getErrorMessage } from "@/lib/admin-api"

import { AdminButton } from "../ui/Button"
import { FormField, Select, Textarea } from "../ui/Field"
import { DetailEmpty, DetailGrid, DetailItem } from "../ui/Detail"
import { InfoNotice } from "../ui/FilterBar"
import { Modal } from "../ui/Modal"
import { EmptyState, ErrorState, Skeleton } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"
import { Thumbnail } from "../ui/Thumbnail"
import { useToast } from "../ui/Toast"

export interface BookingDetailDialogProps {
  bookingId: string | null
  onOpenChange: (open: boolean) => void
}

const WORKFLOW_STEPS: readonly BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
]

function SectionHeading({
  title,
  icon: Icon,
  count,
}: {
  title: string
  icon: React.ElementType
  count?: number
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
        <Icon aria-hidden="true" className="size-3.5" />
        {title}
      </h3>
      {typeof count === "number" ? (
        <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted">
          {count}
        </span>
      ) : null}
    </div>
  )
}

function BookingProgress({ status }: { status: BookingStatus }) {
  const currentIndex = WORKFLOW_STEPS.indexOf(status)
  if (currentIndex === -1) return null

  return (
    <div>
      <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
        Event progress
      </p>
      <ol className="mt-2 grid grid-cols-5 gap-1.5 sm:gap-2">
        {WORKFLOW_STEPS.map((step, index) => {
          const reached = index <= currentIndex
          const isCurrent = index === currentIndex
          return (
            <li key={step} className="min-w-0">
              <div
                aria-hidden="true"
                className={cn(
                  "h-1.5 rounded-full",
                  reached ? "bg-admin-forest" : "bg-admin-cream"
                )}
              />
              <p
                className={cn(
                  "mt-1.5 flex items-center gap-1 text-[10.5px] leading-tight font-semibold sm:text-[11px]",
                  isCurrent
                    ? "text-admin-forest"
                    : reached
                      ? "text-admin-ink"
                      : "text-admin-muted"
                )}
                title={step}
              >
                {reached ? (
                  <Check aria-hidden="true" className="size-3 shrink-0" />
                ) : null}
                <span className="truncate">{step}</span>
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function BookingDetailSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-16 rounded-2xl" />
      <div className="flex items-start justify-between gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-5 w-36 rounded-full" />
        </div>
        <Skeleton className="h-20 w-36 rounded-xl" />
      </div>
      <Skeleton className="h-14 rounded-2xl" />
      <Skeleton className="h-56 rounded-2xl" />
      <Skeleton className="h-44 rounded-2xl" />
      <span className="sr-only">Loading booking details…</span>
    </div>
  )
}

/**
 * Read-only booking record for administrators: event brief, package snapshot,
 * payment summary and status timeline. There are deliberately no workflow
 * buttons — customers and catering managers drive the booking forward.
 */
export function BookingDetailDialog({
  bookingId,
  onOpenChange,
}: BookingDetailDialogProps) {
  const open = bookingId !== null
  const { toast } = useToast()
  const { data, error, isLoading, refresh, setData } = useAdminQuery<AdminBooking>(
    bookingId ? `/bookings/${encodeURIComponent(bookingId)}` : null
  )
  const [issueType, setIssueType] = useState<BookingIssueType>("other")
  const [issueDescription, setIssueDescription] = useState("")
  const [issuePending, setIssuePending] = useState(false)
  const [issueActionPending, setIssueActionPending] = useState<string | null>(null)

  async function handleCreateIssue() {
    if (!data || issuePending) return
    const description = issueDescription.trim()
    if (description.length < 3) {
      toast({
        title: "Issue description required",
        description: "Enter at least 3 characters describing the issue.",
        variant: "error",
      })
      return
    }

    setIssuePending(true)
    try {
      const updated = await createBookingIssue(data.id, {
        type: issueType,
        description,
      })
      setData(updated)
      setIssueDescription("")
      toast({
        title: "Booking issue recorded",
        description: "The moderation record was added to this booking.",
        variant: "success",
      })
    } catch (caught) {
      toast({
        title: "Couldn’t record booking issue",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setIssuePending(false)
    }
  }

  async function handleUpdateIssue(
    issueId: string,
    status: BookingIssueStatus,
    resolutionNote?: string
  ) {
    if (!data || issueActionPending) return
    setIssueActionPending(issueId)
    try {
      const updated = await updateBookingIssue(data.id, issueId, {
        status,
        resolutionNote,
      })
      setData(updated)
      toast({
        title: status === "resolved" ? "Issue resolved" : "Issue updated",
        description: `The issue is now ${status}.`,
        variant: "success",
      })
    } catch (caught) {
      toast({
        title: "Couldn’t update booking issue",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setIssueActionPending(null)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={data?.bookingNumber ?? "Booking details"}
      description="The complete booking record, event brief, package snapshot, payment summary and status history."
      size="xl"
      footer={
        <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
          Close
        </AdminButton>
      }
    >
      {isLoading && !data ? (
        <BookingDetailSkeleton />
      ) : error && !data ? (
        <ErrorState
          compact
          title="We couldn’t load this booking"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5" aria-busy={isLoading}>
          <InfoNotice icon={<Info aria-hidden="true" className="size-4" />}>
            <span className="font-semibold">Monitoring only.</span> Admins can
            review every booking, but decisions, event progress and
            cancellations are handled by the customer and their catering
            manager.
          </InfoNotice>

          {/* Summary header */}
          <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold tracking-[0.16em] text-admin-orange uppercase">
                Booking
              </p>
              <p className="mt-0.5 font-display text-xl leading-snug font-semibold text-admin-ink">
                {data.bookingNumber}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge tone={getBookingStatusTone(data.status)} dot>
                  {data.status}
                </StatusBadge>
                <StatusBadge tone={getPaymentStatusTone(data.paymentStatus)}>
                  {data.paymentStatus}
                </StatusBadge>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-admin-muted">
                Requested {formatDateTime(data.createdAt)} · Last updated{" "}
                {formatDateTime(data.updatedAt)}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-admin-line bg-admin-ivory px-4 py-3 sm:text-right">
              <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                Booking total
              </p>
              <p className="mt-1 font-display text-2xl leading-none font-bold text-admin-ink">
                {formatTaka(data.totalAmount)}
              </p>
              <p className="mt-1 text-[11px] text-admin-muted">
                {data.package.name}
              </p>
            </div>
          </div>

          <BookingProgress status={data.status} />

          {data.rejectionReason ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-[#f3c4c2] bg-[#fff6f5] p-4 text-[13px] leading-relaxed text-[#b33838]"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <div className="min-w-0">
                <p className="font-semibold text-admin-ink">Rejection reason</p>
                <p className="mt-0.5 whitespace-pre-line">
                  {data.rejectionReason}
                </p>
              </div>
            </div>
          ) : null}

          {/* Booking details */}
          <div className="space-y-3">
            <SectionHeading title="Booking details" icon={ClipboardList} />
            <div className="rounded-2xl border border-admin-line p-4">
              <DetailGrid>
                <DetailItem label="Customer">
                  <span className="block font-medium">
                    {data.customer.name}
                  </span>
                  <span className="mt-0.5 block text-xs break-all text-admin-muted">
                    {data.customer.email}
                  </span>
                </DetailItem>
                <DetailItem label="Catering manager">
                  <span className="font-medium">{data.manager.name}</span>
                </DetailItem>
                <DetailItem label="Package">
                  <span className="font-medium">{data.package.name}</span>
                  <span className="mt-0.5 block text-xs text-admin-muted">
                    {data.package.category}
                  </span>
                </DetailItem>
                <DetailItem label="Event type">{data.eventType}</DetailItem>
                <DetailItem label="Event date">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock
                      aria-hidden="true"
                      className="size-3.5 text-admin-muted"
                    />
                    {formatDate(data.eventDate)}
                  </span>
                </DetailItem>
                <DetailItem label="Guests">
                  <span className="inline-flex items-center gap-1.5">
                    <Users
                      aria-hidden="true"
                      className="size-3.5 text-admin-muted"
                    />
                    {formatNumber(data.guestCount)}{" "}
                    {data.guestCount === 1 ? "guest" : "guests"}
                  </span>
                </DetailItem>
                <DetailItem label="Event location" full>
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                    />
                    <span>{data.location}</span>
                  </span>
                </DetailItem>
                <DetailItem label="Special instructions" full>
                  {data.specialInstructions ? (
                    <span className="whitespace-pre-line">
                      {data.specialInstructions}
                    </span>
                  ) : (
                    <DetailEmpty />
                  )}
                </DetailItem>
              </DetailGrid>
            </div>
          </div>

          {/* Package snapshot */}
          <div className="space-y-3">
            <SectionHeading
              title="Package snapshot"
              icon={UtensilsCrossed}
            />
            <div className="rounded-2xl border border-admin-line p-4">
              <div className="flex items-start gap-3">
                <Thumbnail
                  src={data.package.image}
                  alt={data.package.name}
                  className="size-14 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base leading-snug font-semibold text-admin-ink">
                    {data.package.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-admin-muted">
                    {data.package.category}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-admin-muted">
                    <span className="font-semibold tabular-nums text-admin-ink">
                      {formatTaka(data.package.pricePerPerson)}
                    </span>{" "}
                    per person · Minimum{" "}
                    <span className="font-semibold tabular-nums text-admin-ink">
                      {formatNumber(data.package.minimumGuests)}
                    </span>{" "}
                    guests
                  </p>
                </div>
              </div>

              <p className="mt-3 border-t border-admin-line pt-3 text-[13px] leading-relaxed whitespace-pre-line text-admin-muted">
                {data.package.description}
              </p>

              {data.package.menuItems.length > 0 ? (
                <div className="mt-4">
                  <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                    Menu at time of booking
                  </p>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {data.package.menuItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2.5 rounded-xl border border-admin-line/80 bg-admin-cream/25 px-3 py-2"
                      >
                        <Thumbnail
                          src={item.image}
                          alt={item.name}
                          className="size-8 rounded-lg"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-admin-ink">
                            {item.name}
                          </p>
                          <p className="truncate text-[10.5px] text-admin-muted">
                            {item.foodCategory}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          {/* Payment summary */}
          <div className="space-y-3">
            <SectionHeading title="Payment summary" icon={CreditCard} />
            {data.payment ? (
              <div className="rounded-2xl border border-admin-line p-4">
                <DetailGrid>
                  <DetailItem label="Transaction ID">
                    <span className="font-mono text-xs break-all">
                      {data.payment.transactionId}
                    </span>
                  </DetailItem>
                  <DetailItem label="Transaction status">
                    <StatusBadge
                      tone={getTransactionStatusTone(data.payment.status)}
                      dot
                    >
                      {data.payment.status}
                    </StatusBadge>
                  </DetailItem>
                  <DetailItem label="Amount">
                    <span className="font-semibold tabular-nums">
                      {formatTaka(data.payment.amount)}{" "}
                      <span className="text-xs font-medium text-admin-muted">
                        {data.payment.currency}
                      </span>
                    </span>
                  </DetailItem>
                  <DetailItem label="Payment method">
                    {data.payment.paymentMethod}
                  </DetailItem>
                  <DetailItem label="Initiated">
                    {formatDateTime(data.payment.createdAt)}
                  </DetailItem>
                  <DetailItem label="Paid at">
                    {data.payment.paidAt ? (
                      formatDateTime(data.payment.paidAt)
                    ) : (
                      <DetailEmpty />
                    )}
                  </DetailItem>
                </DetailGrid>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl border border-dashed border-admin-line bg-admin-cream/30 p-4 text-[13px] leading-relaxed text-admin-muted">
                <ReceiptText
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <p>
                  No payment has been initiated for this booking yet. Payment
                  status is{" "}
                  <span className="font-semibold text-admin-ink">
                    {data.paymentStatus}
                  </span>
                  ; payments are only confirmed through the payment gateway.
                </p>
              </div>
            )}
          </div>

          {/* Booking issue moderation */}
          <div className="space-y-3">
            <SectionHeading
              title="Reported issues & fraud checks"
              icon={AlertCircle}
              count={data.issues?.length ?? 0}
            />
            <div className="rounded-2xl border border-admin-line p-4">
              {data.issues?.length ? (
                <ul className="mb-4 space-y-2">
                  {data.issues.map((issue) => {
                    const pending = issueActionPending === issue.id
                    const resolved =
                      issue.status === "resolved" ||
                      issue.status === "dismissed"
                    return (
                      <li
                        key={issue.id}
                        className="rounded-xl border border-admin-line/80 bg-admin-cream/25 px-3.5 py-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-admin-ink">
                              {issue.type.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-admin-muted">
                              {issue.description}
                            </p>
                          </div>
                          <StatusBadge
                            tone={
                              issue.status === "resolved"
                                ? "success"
                                : issue.status === "dismissed"
                                  ? "neutral"
                                  : issue.status === "investigating"
                                    ? "orange"
                                    : "warning"
                            }
                            dot
                          >
                            {issue.status.replace(/\b\w/g, (letter) => letter.toUpperCase())}
                          </StatusBadge>
                        </div>
                        {issue.resolutionNote ? (
                          <p className="mt-2 border-t border-admin-line pt-2 text-[11.5px] text-admin-muted">
                            Resolution: {issue.resolutionNote}
                          </p>
                        ) : null}
                        {!resolved ? (
                          <div className="mt-3 flex flex-wrap justify-end gap-2">
                            {issue.status !== "investigating" ? (
                              <AdminButton
                                variant="secondary"
                                size="sm"
                                loading={pending}
                                onClick={() =>
                                  void handleUpdateIssue(issue.id, "investigating")
                                }
                              >
                                Investigate
                              </AdminButton>
                            ) : null}
                            <AdminButton
                              variant="danger-soft"
                              size="sm"
                              loading={pending}
                              onClick={() =>
                                void handleUpdateIssue(issue.id, "dismissed")
                              }
                            >
                              Dismiss
                            </AdminButton>
                            <AdminButton
                              variant="success-soft"
                              size="sm"
                              loading={pending}
                              onClick={() =>
                                void handleUpdateIssue(
                                  issue.id,
                                  "resolved",
                                  "Reviewed and resolved by an administrator."
                                )
                              }
                            >
                              Resolve
                            </AdminButton>
                          </div>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="mb-4 text-xs leading-relaxed text-admin-muted">
                  No issues or fraud flags have been recorded for this booking.
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                <FormField label="Issue type" htmlFor="booking-issue-type">
                  <Select
                    id="booking-issue-type"
                    value={issueType}
                    onChange={(event) =>
                      setIssueType(event.target.value as BookingIssueType)
                    }
                  >
                    <option value="customer_complaint">Customer complaint</option>
                    <option value="manager_complaint">Manager complaint</option>
                    <option value="fraud">Suspected fraud</option>
                    <option value="payment">Payment issue</option>
                    <option value="other">Other</option>
                  </Select>
                </FormField>
                <FormField label="Issue description" htmlFor="booking-issue-description">
                  <Textarea
                    id="booking-issue-description"
                    value={issueDescription}
                    maxLength={2000}
                    onChange={(event) => setIssueDescription(event.target.value)}
                    placeholder="Describe the report or suspicious activity..."
                  />
                </FormField>
              </div>
              <div className="mt-3 flex justify-end">
                <AdminButton
                  variant="danger"
                  size="sm"
                  loading={issuePending}
                  onClick={() => void handleCreateIssue()}
                >
                  Record issue
                </AdminButton>
              </div>
            </div>
          </div>

          {/* Status history */}
          <div className="space-y-3">
            <SectionHeading
              title="Status history"
              icon={History}
              count={data.statusHistory.length}
            />
            {data.statusHistory.length === 0 ? (
              <EmptyState
                icon={History}
                title="No status history"
                description="Status changes for this booking will appear here."
                compact
              />
            ) : (
              <ol className="space-y-0">
                {data.statusHistory.map((entry, index) => (
                  <li
                    key={`${entry.status}-${entry.changedAt}-${index}`}
                    className="relative flex gap-3 pb-4 last:pb-0"
                  >
                    {index < data.statusHistory.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-5 left-[7px] h-[calc(100%-12px)] w-px bg-admin-line"
                      />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative z-10 mt-1.5 size-3.5 shrink-0 rounded-full border-2 border-admin-ivory ring-2",
                        index === data.statusHistory.length - 1
                          ? "bg-admin-orange ring-admin-orange/25"
                          : "bg-admin-forest ring-admin-forest/20"
                      )}
                    />
                    <div className="min-w-0 flex-1 rounded-xl border border-admin-line/80 bg-admin-cream/25 px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge
                          tone={getBookingStatusTone(entry.status)}
                          dot
                        >
                          {entry.status}
                        </StatusBadge>
                        <span className="text-[11px] whitespace-nowrap text-admin-muted">
                          {formatDateTime(entry.changedAt)}
                        </span>
                      </div>
                      {entry.note ? (
                        <p className="mt-1.5 text-xs leading-relaxed text-admin-muted">
                          {entry.note}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
