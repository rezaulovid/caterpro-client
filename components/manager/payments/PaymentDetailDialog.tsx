"use client"

import {
  AlertTriangle,
  CalendarCheck,
  CreditCard,
  History,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import { InfoNotice } from "@/components/admin/ui/FilterBar"
import { Modal } from "@/components/admin/ui/Modal"
import { EmptyState, ErrorState, Skeleton } from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import {
  getTransactionStatusTone,
} from "@/constants/admin"
import { useManagerQuery } from "@/hooks/use-manager-api"
import {
  formatDateTime,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { buildQueryString } from "@/lib/manager-api"
import { cn } from "@/lib/utils"
import type {
  AdminTransaction,
  Pagination as PaginationMeta,
  TransactionStatus,
} from "@/types/admin"

interface PaymentHistoryEnvelope {
  data: AdminTransaction[]
  pagination?: PaginationMeta
}

const HISTORY_LIMIT = 10

export interface PaymentDetailDialogProps {
  /** Transaction document id (`/payments/:id`), or `null` when closed. */
  transactionId: string | null
  onOpenChange: (open: boolean) => void
}

function SectionHeading({
  title,
  icon: Icon,
}: {
  title: string
  icon: React.ElementType
}) {
  return (
    <h3 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
      <Icon aria-hidden="true" className="size-3.5" />
      {title}
    </h3>
  )
}

function DialogSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-40 rounded-2xl" />
      <span className="sr-only">Loading payment details…</span>
    </div>
  )
}

/**
 * Read-only payment detail: gateway transaction record plus every payment
 * attempt recorded against the same booking. Managers have no payment mutation
 * endpoints — statuses are written only by verified SSLCommerz callbacks.
 */
export function PaymentDetailDialog({
  transactionId,
  onOpenChange,
}: PaymentDetailDialogProps) {
  const open = transactionId !== null
  const detailQuery = useManagerQuery<AdminTransaction>(
    transactionId ? `/payments/${encodeURIComponent(transactionId)}` : null
  )
  const detail = detailQuery.data

  const historyQuery = useManagerQuery<PaymentHistoryEnvelope>(
    detail
      ? `/payments${buildQueryString({
          bookingId: detail.bookingId,
          page: 1,
          limit: HISTORY_LIMIT,
          sort: "newest",
        })}`
      : null,
    { raw: true }
  )
  const history = historyQuery.data?.data ?? []

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={detail ? `Payment ${detail.bookingNumber}` : "Payment details"}
      description="Gateway transaction record, booking and customer details, and payment attempts for the same booking."
      size="xl"
      footer={
        <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
          Close
        </AdminButton>
      }
    >
      {detailQuery.isLoading && !detail ? (
        <DialogSkeleton />
      ) : detailQuery.error && !detail ? (
        <ErrorState
          compact
          title="We couldn’t load this payment"
          message={detailQuery.error}
          onRetry={detailQuery.refresh}
        />
      ) : detail ? (
        <div className="space-y-5" aria-busy={detailQuery.isLoading}>
          {/* Summary */}
          <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold tracking-[0.16em] text-admin-orange uppercase">
                Transaction
              </p>
              <p className="mt-0.5 font-mono text-sm leading-snug font-semibold break-all text-admin-ink">
                {detail.transactionId}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge
                  tone={getTransactionStatusTone(detail.status)}
                  dot
                >
                  {detail.status}
                </StatusBadge>
                <StatusBadge tone="neutral">{detail.paymentMethod}</StatusBadge>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-admin-muted">
                Initiated {formatDateTime(detail.createdAt)}
                {detail.paidAt
                  ? ` · Paid ${formatDateTime(detail.paidAt)}`
                  : ""}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-admin-line bg-admin-ivory px-4 py-3 sm:text-right">
              <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                Payment amount
              </p>
              <p className="mt-1 font-display text-2xl leading-none font-bold text-admin-ink">
                {formatTaka(detail.amount)}
              </p>
              <p className="mt-1 text-[11px] text-admin-muted">
                {detail.currency}
              </p>
            </div>
          </div>

          <InfoNotice
            tone="info"
            icon={<ShieldCheck aria-hidden="true" className="size-4" />}
          >
            Payments are processed and verified by the SSLCommerz gateway.
            Managers can view payment records but cannot change a transaction’s
            status — only gateway-verified{" "}
            <span className="font-semibold">Paid</span> transactions count as
            received revenue.
          </InfoNotice>

          {detail.failureReason ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-[#f3c4c2] bg-[#fff6f5] p-4 text-[13px] leading-relaxed text-[#b33838]"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <div className="min-w-0">
                <p className="font-semibold text-admin-ink">Failure reason</p>
                <p className="mt-0.5 break-words whitespace-pre-line">
                  {detail.failureReason}
                </p>
              </div>
            </div>
          ) : null}

          {/* Customer & booking */}
          <div className="space-y-3">
            <SectionHeading title="Customer & booking" icon={UserRound} />
            <div className="rounded-2xl border border-admin-line p-4">
              <DetailGrid>
                <DetailItem label="Customer">{detail.customer.name}</DetailItem>
                <DetailItem label="Booking ID">{detail.bookingNumber}</DetailItem>
                <DetailItem label="Package">
                  {detail.packageName ? (
                    detail.packageName
                  ) : (
                    <span className="text-admin-muted">Package unavailable</span>
                  )}
                </DetailItem>
                <DetailItem label="Payment method">
                  {detail.paymentMethod}
                </DetailItem>
                <DetailItem label="Transaction ID" full>
                  <span className="font-mono text-xs break-all">
                    {detail.transactionId}
                  </span>
                </DetailItem>
              </DetailGrid>
            </div>
          </div>

          {/* Payment record */}
          <div className="space-y-3">
            <SectionHeading title="Payment record" icon={CreditCard} />
            <div className="rounded-2xl border border-admin-line p-4">
              <DetailGrid>
                <DetailItem label="Amount">
                  <span className="font-semibold tabular-nums">
                    {formatTaka(detail.amount)}{" "}
                    <span className="text-xs font-medium text-admin-muted">
                      {detail.currency}
                    </span>
                  </span>
                </DetailItem>
                <DetailItem label="Status">
                  <StatusBadge
                    tone={getTransactionStatusTone(detail.status)}
                    dot
                  >
                    {detail.status}
                  </StatusBadge>
                </DetailItem>
                <DetailItem label="Initiated">
                  {formatDateTime(detail.createdAt)}
                </DetailItem>
                <DetailItem label="Paid at">
                  {detail.paidAt ? (
                    formatDateTime(detail.paidAt)
                  ) : (
                    <DetailEmpty />
                  )}
                </DetailItem>
                <DetailItem label="Last updated">
                  {formatDateTime(detail.updatedAt)}
                </DetailItem>
                <DetailItem label="Verified revenue">
                  {detail.status === "Paid" ? (
                    <StatusBadge tone="success">Included</StatusBadge>
                  ) : (
                    <StatusBadge tone="neutral">Not counted</StatusBadge>
                  )}
                </DetailItem>
              </DetailGrid>
            </div>
          </div>

          {/* Payment attempts for this booking */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <SectionHeading title="Payment history for this booking" icon={History} />
              {history.length > 0 ? (
                <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted">
                  {history.length}
                  {historyQuery.data?.pagination &&
                  historyQuery.data.pagination.total > history.length
                    ? ` of ${formatNumber(historyQuery.data.pagination.total)}`
                    : ""}
                </span>
              ) : null}
            </div>

            {historyQuery.isLoading && !historyQuery.data ? (
              <div className="space-y-2" role="status" aria-label="Loading payment history">
                {Array.from({ length: 2 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 rounded-2xl" />
                ))}
              </div>
            ) : historyQuery.error && !historyQuery.data ? (
              <div
                role="alert"
                className="flex flex-col items-center gap-2 rounded-2xl border border-[#f3c4c2] bg-[#fff8f7] px-4 py-5 text-center"
              >
                <p className="text-[13px] text-admin-muted">
                  {historyQuery.error}
                </p>
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={historyQuery.refresh}
                >
                  Try again
                </AdminButton>
              </div>
            ) : history.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No other payment attempts"
                description="Every gateway attempt for this booking would be listed here."
                compact
              />
            ) : (
              <ul className="space-y-2">
                {history.map((entry) => {
                  const isCurrent = entry.id === detail.id
                  return (
                    <li
                      key={entry.id}
                      className={cn(
                        "flex flex-col gap-2 rounded-2xl border p-3.5 sm:flex-row sm:items-center sm:justify-between",
                        isCurrent
                          ? "border-admin-forest/25 bg-admin-forest-soft/40"
                          : "border-admin-line bg-admin-ivory"
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={cn(
                            "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full",
                            entry.status === "Paid"
                              ? "bg-[#e6f4ec] text-[#116b44]"
                              : entry.status === "Failed"
                                ? "bg-[#fdeceb] text-[#b33838]"
                                : "bg-admin-cream text-admin-muted"
                          )}
                        >
                          <Wallet aria-hidden="true" className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-admin-ink">
                            {formatTaka(entry.amount)}
                            <span className="text-[11px] font-medium text-admin-muted">
                              {entry.paymentMethod}
                            </span>
                            {isCurrent ? (
                              <StatusBadge tone="forest">This payment</StatusBadge>
                            ) : null}
                          </p>
                          <p className="mt-0.5 font-mono text-[10.5px] break-all text-admin-muted">
                            {entry.transactionId}
                          </p>
                          <p className="mt-0.5 text-[11px] text-admin-muted">
                            {entry.paidAt
                              ? `Paid ${formatDateTime(entry.paidAt)}`
                              : `Initiated ${formatDateTime(entry.createdAt)}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0">
                        <StatusBadge
                          tone={getTransactionStatusTone(
                            entry.status as TransactionStatus
                          )}
                          dot
                        >
                          {entry.status}
                        </StatusBadge>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Booking link context */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-admin-line bg-admin-cream/30 px-4 py-3 text-xs leading-relaxed text-admin-muted">
            <CalendarCheck
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <p>
              This transaction belongs to booking{" "}
              <span className="font-semibold text-admin-ink">
                {detail.bookingNumber}
              </span>
              . Booking and event status are managed from Booking Requests and
              Events — payment status stays under gateway control.
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
