"use client"

import Link from "next/link"
import { useState } from "react"
import {
  Activity,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  History,
  LockKeyhole,
  MapPin,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  UtensilsCrossed,
  Wallet,
  XCircle,
} from "lucide-react"

import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import {
  DetailEmpty,
  DetailGrid,
  DetailItem,
} from "@/components/admin/ui/Detail"
import { InfoNotice } from "@/components/admin/ui/FilterBar"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import {
  EmptyState,
  ErrorState,
  Skeleton,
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
import {
  customerRoutes,
  getBookingStatusTone,
  getPaymentStatusTone,
  getTransactionStatusTone,
} from "@/constants/customer"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { useInitiatePayment } from "@/hooks/use-initiate-payment"
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { buildCustomerQueryString } from "@/lib/customer-api"
import {
  getBookingStageLabel,
  getPaymentMethodLabel,
} from "@/lib/customer-format"
import {
  canPayCustomerBooking,
  getPaymentStatusLabel,
} from "@/lib/payment-format"
import type {
  BookingPaymentSummary,
  CustomerBooking,
  CustomerListEnvelope,
  CustomerTransaction,
} from "@/types/customer"
import { cn } from "@/lib/utils"

import { BookingProgressTimeline } from "./BookingProgressTimeline"
import { CancelBookingDialog } from "./CancelBookingDialog"
import { PackageImage } from "../packages/PackageImage"

interface PaymentNotice {
  tone: "info" | "forest" | "warning"
  title: string
  body: string
}

function getPaymentNotice(
  booking: CustomerBooking,
  latestTransaction: CustomerTransaction | null
): PaymentNotice | null {
  if (booking.paymentStatus === "Paid") {
    return {
      tone: "forest",
      title: "Payment received",
      body: `Your full payment of ${formatTaka(booking.totalAmount)} for this booking has been verified. Thank you!`,
    }
  }

  if (booking.status !== "Completed") {
    return null
  }

  if (booking.paymentStatus === "Pending") {
    return {
      tone: "warning",
      title: "Payment is being confirmed",
      body: "We’re waiting for the payment gateway to confirm your transaction. If you closed the gateway page without paying, you can safely start a new full payment below.",
    }
  }

  if (booking.paymentStatus === "Refunded") {
    return {
      tone: "info",
      title: "Payment refunded",
      body: "This booking’s payment has been marked as refunded. Contact CaterPro support if you have any questions.",
    }
  }

  if (
    booking.paymentStatus === "Failed" ||
    latestTransaction?.status === "Failed"
  ) {
    return {
      tone: "warning",
      title: "Your last payment attempt didn’t go through",
      body:
        latestTransaction?.failureReason ??
        "The payment was not completed. No money was captured — you can retry the full payment below.",
    }
  }

  return {
    tone: "forest",
    title: "Your event is complete — payment is now due",
    body: `Pay the full amount of ${formatTaka(booking.totalAmount)} securely through SSLCommerz. Your booking is marked Paid only after the server verifies the payment with the gateway.`,
  }
}

function BackToBookingsLink() {
  return (
    <Link
      href={customerRoutes.bookings}
      className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-admin-forest transition-colors hover:text-admin-forest-dark focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
    >
      <ArrowLeft aria-hidden="true" className="size-3.5" />
      Back to My Bookings
    </Link>
  )
}

function BookingDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading booking details"
      className="space-y-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-3 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          {[0, 1].map((card) => (
            <div
              key={card}
              className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-6"
            >
              <Skeleton className="h-5 w-44" />
              <Skeleton className="mt-2 h-3 w-72 max-w-full" />
              <div className="mt-5 space-y-3">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-5">
          {[0, 1].map((card) => (
            <div
              key={card}
              className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-6"
            >
              <Skeleton className="h-5 w-36" />
              <Skeleton className="mt-4 h-24 w-full rounded-2xl" />
              <Skeleton className="mt-4 h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}

export interface BookingDetailViewProps {
  bookingId: string
}

/**
 * Booking details for one booking owned by the signed-in customer: progress
 * timeline, package snapshot with menu items, event details, server-computed
 * pricing, payment summary and the payment history for this booking.
 */
export function BookingDetailView({ bookingId }: BookingDetailViewProps) {
  const [cancelOpen, setCancelOpen] = useState(false)
  const { payNow, pendingBookingId } = useInitiatePayment()

  const bookingQuery = useCustomerQuery<CustomerBooking>(
    `/bookings/${encodeURIComponent(bookingId)}`
  )
  const paymentsPath = `/payments${buildCustomerQueryString({
    bookingId,
    limit: 50,
    sort: "newest",
  })}`
  const paymentsQuery = useCustomerQuery<
    CustomerListEnvelope<CustomerTransaction>
  >(paymentsPath, { raw: true })

  const booking = bookingQuery.data
  const payments = paymentsQuery.data?.data ?? []

  if (bookingQuery.isLoading && !booking) {
    return (
      <div className="space-y-5">
        <BackToBookingsLink />
        <BookingDetailSkeleton />
      </div>
    )
  }

  if (bookingQuery.error || !booking) {
    return (
      <div className="space-y-5">
        <BackToBookingsLink />
        <ErrorState
          title="We couldn’t load this booking"
          message={
            bookingQuery.error ??
            "This booking may have been removed or you may not have access to it."
          }
          onRetry={bookingQuery.refresh}
        />
        <div className="flex justify-center">
          <Link
            href={customerRoutes.bookings}
            className={cn(adminButtonVariants({ variant: "secondary", size: "sm" }))}
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    )
  }

  const latestTransaction = payments[0] ?? null
  const latestPayment: BookingPaymentSummary | null =
    booking.payment ??
    (latestTransaction
      ? {
          transactionId: latestTransaction.transactionId,
          amount: latestTransaction.amount,
          currency: latestTransaction.currency,
          paymentMethod: latestTransaction.paymentMethod,
          status: latestTransaction.status,
          createdAt: latestTransaction.createdAt,
          paidAt: latestTransaction.paidAt,
        }
      : null)

  const canPay = canPayCustomerBooking(booking)
  const canCancel = booking.allowedActions.canCancel
  const isPayingThis = pendingBookingId === booking.id
  const isPaying = pendingBookingId !== null
  const paymentNotice = getPaymentNotice(booking, latestTransaction)
  const paymentsInitialLoading =
    paymentsQuery.isLoading && !paymentsQuery.data

  return (
    <div className="space-y-5">
      <BackToBookingsLink />

      <PageHeader
        eyebrow="Booking Details"
        title={`Booking ${booking.bookingNumber}`}
        description={`${booking.package.name} · ${booking.eventType} · ${getBookingStageLabel(booking.status)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={getBookingStatusTone(booking.status)} dot>
              {booking.status}
            </StatusBadge>
            <StatusBadge tone={getPaymentStatusTone(booking.paymentStatus)}>
              {getPaymentStatusLabel(booking.paymentStatus, booking.status)}
            </StatusBadge>
            {canCancel ? (
              <AdminButton
                variant="danger-soft"
                size="md"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle aria-hidden="true" className="size-4" />
                Cancel Request
              </AdminButton>
            ) : null}
            {canPay ? (
              <AdminButton
                variant="orange"
                size="md"
                loading={isPayingThis}
                disabled={isPaying && !isPayingThis}
                onClick={() =>
                  void payNow(booking.id, booking.bookingNumber)
                }
              >
                {!isPayingThis ? (
                  <CreditCard aria-hidden="true" className="size-4" />
                ) : null}
                {isPayingThis
                  ? "Starting…"
                  : booking.paymentStatus === "Failed"
                    ? "Retry Payment"
                    : "Pay Now"}
              </AdminButton>
            ) : null}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* ------------------------------ Main column ------------------------------ */}
        <div className="min-w-0 space-y-5">
          <SectionCard
            title="Event Progress"
            description="Follow your booking from the initial request through to the completed event."
            icon={Activity}
          >
            <BookingProgressTimeline booking={booking} />
          </SectionCard>

          <SectionCard
            title="Package Details"
            description="The package snapshot saved with your booking at the time of your request."
            icon={UtensilsCrossed}
          >
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="w-full shrink-0 overflow-hidden rounded-2xl border border-admin-line md:w-60">
                <PackageImage
                  src={booking.package.image}
                  alt={`${booking.package.name} catering package`}
                  className="h-44 w-full md:h-full md:min-h-40"
                  sizes="(max-width: 768px) 100vw, 240px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="forest">
                    {booking.package.category}
                  </StatusBadge>
                  <span className="text-[11px] text-admin-muted">
                    Catering manager:{" "}
                    <span className="font-medium text-admin-ink">
                      {booking.manager.name}
                    </span>
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl leading-snug font-semibold text-admin-ink">
                  {booking.package.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-admin-muted">
                  {booking.package.description}
                </p>
                <p className="mt-3 text-xs text-admin-muted">
                  Package price at booking:{" "}
                  <span className="font-semibold text-admin-forest">
                    {formatTaka(booking.package.pricePerPerson)} per person
                  </span>{" "}
                  · minimum {formatNumber(booking.package.minimumGuests)}{" "}
                  guests
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-admin-line/70 pt-4">
              <h4 className="font-display text-base font-semibold text-admin-ink">
                Menu items
              </h4>
              {booking.package.menuItems.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-admin-line bg-admin-cream/35 px-4 py-4 text-center text-sm text-admin-muted">
                  This package didn’t list individual menu items. Reach out to
                  your catering manager for the full menu.
                </p>
              ) : (
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {booking.package.menuItems.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-admin-line bg-admin-cream/30 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-semibold text-admin-ink">
                          {item.name}
                        </p>
                        <span className="inline-flex shrink-0 items-center rounded-full bg-admin-forest-soft px-2 py-0.5 text-[10px] font-semibold text-admin-forest">
                          {item.foodCategory}
                        </span>
                      </div>
                      {item.description ? (
                        <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                          {item.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </SectionCard>

          <SectionCard
            title="Event Details"
            description="The occasion details you shared when requesting this booking."
            icon={CalendarDays}
          >
            <DetailGrid>
              <DetailItem label="Event type">{booking.eventType}</DetailItem>
              <DetailItem label="Event date">
                {formatDate(booking.eventDate)}
              </DetailItem>
              <DetailItem label="Guest count">
                {formatNumber(booking.guestCount)} guests
              </DetailItem>
              <DetailItem label="Requested on">
                {formatDate(booking.createdAt, { withTime: true })}
              </DetailItem>
              <DetailItem label="Event location" full>
                <span className="inline-flex items-start gap-1.5">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-admin-muted"
                  />
                  <span>{booking.location}</span>
                </span>
              </DetailItem>
              <DetailItem label="Special instructions" full>
                {booking.specialInstructions?.trim() ? (
                  <span className="block rounded-xl border border-admin-line bg-admin-cream/35 px-3.5 py-3 text-sm leading-relaxed whitespace-pre-line">
                    {booking.specialInstructions}
                  </span>
                ) : (
                  <span className="text-admin-muted">
                    No special instructions were provided.
                  </span>
                )}
              </DetailItem>
              <DetailItem label="Last updated">
                {formatDate(booking.updatedAt, { withTime: true })}
              </DetailItem>
              <DetailItem label="Catering manager">
                {booking.manager.name || <DetailEmpty />}
              </DetailItem>
            </DetailGrid>
          </SectionCard>

          <SectionCard
            title="Payment History"
            description="Every payment attempt recorded for this booking. Only a gateway-verified payment marks a booking as Paid."
            icon={History}
            bodyClassName="px-0 pt-4 pb-0"
            action={
              <AdminButton
                variant="ghost"
                size="icon-sm"
                aria-label="Refresh payment history"
                title="Refresh payment history"
                disabled={paymentsQuery.isLoading}
                onClick={paymentsQuery.refresh}
              >
                <RefreshCw
                  aria-hidden="true"
                  className={cn(
                    "size-3.5",
                    paymentsQuery.isLoading && "animate-spin"
                  )}
                />
              </AdminButton>
            }
          >
            {paymentsQuery.error ? (
              <div className="px-5 pb-5 sm:px-6">
                <ErrorState
                  compact
                  title="We couldn’t load the payment history"
                  message={paymentsQuery.error}
                  onRetry={paymentsQuery.refresh}
                />
              </div>
            ) : paymentsInitialLoading ? (
              <div
                className="space-y-3 px-5 pb-5 sm:px-6"
                role="status"
                aria-label="Loading payment history"
              >
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="ml-auto h-6 w-20 rounded-full" />
                  </div>
                ))}
              </div>
            ) : payments.length === 0 ? (
              <div className="px-5 pb-5 sm:px-6">
                <EmptyState
                  icon={ReceiptText}
                  title="No payment attempts yet"
                  description={
                    booking.status === "Completed"
                      ? "Use Pay Now to start your full payment securely through SSLCommerz. The transaction will appear here once it is created."
                      : "Payment becomes available once your event is marked Completed. Only the full booking amount can be paid — no advance or partial payments."
                  }
                  compact
                />
              </div>
            ) : (
              <TableShell className="rounded-none border-x-0 border-b-0 shadow-none">
                <table className={cn(tableClasses, "min-w-[760px]")}>
                  <thead className={theadClasses}>
                    <tr>
                      <th className={thClasses}>Transaction ID</th>
                      <th className={cn(thClasses, "text-right")}>Amount</th>
                      <th className={thClasses}>Payment Method</th>
                      <th className={thClasses}>Payment Date</th>
                      <th className={thClasses}>Payment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((transaction) => (
                      <tr key={transaction.id} className={trClasses}>
                        <td className={tdClasses}>
                          <p className="text-xs font-semibold break-all text-admin-ink">
                            {transaction.transactionId}
                          </p>
                          <p className="mt-0.5 text-[11px] whitespace-nowrap text-admin-muted">
                            Initiated{" "}
                            {formatDate(transaction.createdAt, {
                              withTime: true,
                            })}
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
                        <td className={cn(tdClasses, "whitespace-nowrap")}>
                          {transaction.paidAt
                            ? formatDateTime(transaction.paidAt)
                            : "—"}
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
                            <p className="mt-1 max-w-[260px] text-[11px] leading-snug text-admin-muted">
                              {transaction.failureReason}
                            </p>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableShell>
            )}
          </SectionCard>
        </div>

        {/* -------------------------------- Side column ------------------------------- */}
        <aside className="min-w-0 space-y-5">
          <SectionCard
            title="Payment Summary"
            description="Full payment only, verified by the server."
            icon={Wallet}
          >
            {paymentNotice ? (
              <InfoNotice
                tone={paymentNotice.tone}
                className="mb-4"
                icon={
                  paymentNotice.tone === "forest" ? (
                    <CheckCircle2 aria-hidden="true" className="size-4" />
                  ) : null
                }
              >
                <p className="font-semibold text-admin-ink">
                  {paymentNotice.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-admin-muted">
                  {paymentNotice.body}
                </p>
              </InfoNotice>
            ) : null}

            <div className="rounded-2xl border border-admin-line bg-admin-cream/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-admin-muted">
                  {booking.paymentStatus === "Paid"
                    ? "Amount paid"
                    : "Full amount due"}
                </span>
                <StatusBadge
                  tone={getPaymentStatusTone(booking.paymentStatus)}
                  dot
                >
                  {getPaymentStatusLabel(
                    booking.paymentStatus,
                    booking.status
                  )}
                </StatusBadge>
              </div>
              <p className="mt-1.5 font-display text-[1.85rem] leading-none font-bold text-admin-ink">
                {formatTaka(booking.totalAmount)}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-admin-muted">
                The complete booking amount. CaterPro never asks for advance or
                partial payments.
              </p>
            </div>

            {latestPayment ? (
              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-admin-muted">
                    Latest transaction
                  </dt>
                  <dd className="text-right font-semibold break-all text-admin-ink">
                    {latestPayment.transactionId}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-admin-muted">Payment method</dt>
                  <dd className="font-medium text-admin-ink">
                    {getPaymentMethodLabel(latestPayment.paymentMethod)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-admin-muted">
                    {latestPayment.status === "Paid"
                      ? "Paid on"
                      : "Last attempt"}
                  </dt>
                  <dd className="font-medium text-admin-ink">
                    {formatDateTime(
                      latestPayment.paidAt ?? latestPayment.createdAt
                    )}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-admin-muted">Attempt status</dt>
                  <dd>
                    <StatusBadge
                      tone={getTransactionStatusTone(latestPayment.status)}
                    >
                      {getPaymentStatusLabel(latestPayment.status)}
                    </StatusBadge>
                  </dd>
                </div>
                {latestTransaction?.failureReason &&
                latestPayment.status === "Failed" ? (
                  <p className="rounded-xl border border-[#f2d7a4] bg-[#fdf7ea] px-3 py-2 text-[11px] leading-relaxed text-[#8a5a14]">
                    {latestTransaction.failureReason}
                  </p>
                ) : null}
              </dl>
            ) : null}

            {canPay ? (
              <AdminButton
                variant="orange"
                size="lg"
                className="mt-4 w-full"
                loading={isPayingThis}
                disabled={isPaying && !isPayingThis}
                onClick={() => void payNow(booking.id, booking.bookingNumber)}
              >
                {!isPayingThis ? (
                  <CreditCard aria-hidden="true" className="size-4" />
                ) : null}
                {isPayingThis
                  ? "Starting secure payment…"
                  : `${booking.paymentStatus === "Failed" ? "Retry Payment" : "Pay Now"} · ${formatTaka(booking.totalAmount)}`}
              </AdminButton>
            ) : null}

            {booking.status !== "Completed" &&
            booking.paymentStatus !== "Paid" ? (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-admin-line bg-admin-cream/40 px-3.5 py-3 text-xs leading-relaxed text-admin-muted">
                <LockKeyhole
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0"
                />
                <span>
                  Payment unlocks once your event is marked{" "}
                  <span className="font-semibold text-admin-ink">
                    Completed
                  </span>
                  . You’ll be able to pay the full amount from this page and
                  from My Bookings.
                </span>
              </p>
            ) : null}

            {booking.paymentStatus === "Paid" ? (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#bfe3cf] bg-[#f2fbf6] px-3.5 py-3 text-xs leading-relaxed text-[#116b44]">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0"
                />
                This booking is paid in full. No further payment is needed.
              </p>
            ) : null}

            <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-admin-muted">
              <ShieldCheck
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-admin-forest"
              />
              You’ll be redirected to SSLCommerz’s secure checkout. CaterPro
              verifies every transaction with the gateway before marking it Paid,
              and the amount is recalculated on the server.
            </p>
          </SectionCard>

          <SectionCard title="Pricing Summary" icon={ReceiptText}>
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-admin-muted">Price per person</dt>
                <dd className="font-medium text-admin-ink">
                  {formatTaka(booking.package.pricePerPerson)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-admin-muted">Guest count</dt>
                <dd className="font-medium text-admin-ink">
                  × {formatNumber(booking.guestCount)}
                </dd>
              </div>
              <div className="flex items-end justify-between gap-3 border-t border-admin-line/80 pt-3">
                <dt className="text-[11px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                  Total Amount
                </dt>
                <dd className="font-display text-xl leading-none font-bold text-admin-forest">
                  {formatTaka(booking.totalAmount)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] leading-relaxed text-admin-muted">
              Calculated by CaterPro as {formatTaka(booking.package.pricePerPerson)}{" "}
              × {formatNumber(booking.guestCount)} guests. The server-calculated
              total is always authoritative.
            </p>
          </SectionCard>
        </aside>
      </div>

      {cancelOpen ? (
        <CancelBookingDialog
          key={booking.id}
          booking={booking}
          open
          onOpenChange={setCancelOpen}
          onCancelled={(updated) => {
            bookingQuery.setData(updated)
            paymentsQuery.refresh()
          }}
        />
      ) : null}
    </div>
  )
}
