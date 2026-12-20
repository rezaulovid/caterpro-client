"use client"

import {
  AlertTriangle,
  CalendarClock,
  CreditCard,
  Hash,
  Info,
  ReceiptText,
} from "lucide-react"

import { getTransactionStatusTone } from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import { formatDateTime, formatTaka } from "@/lib/admin-format"
import type { AdminTransaction } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "../ui/Detail"
import { InfoNotice } from "../ui/FilterBar"
import { Modal } from "../ui/Modal"
import { ErrorState, Skeleton } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"

export interface TransactionDetailDialogProps {
  transactionId: string | null
  onOpenChange: (open: boolean) => void
}

function TransactionDetailSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-16 rounded-2xl" />
      <div className="flex items-start justify-between gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-16 w-32 rounded-xl" />
      </div>
      <Skeleton className="h-60 rounded-2xl" />
      <span className="sr-only">Loading transaction details…</span>
    </div>
  )
}

/**
 * Read-only view of a single gateway transaction. Payment state is written only
 * by verified gateway callbacks, so there are deliberately no mutation
 * controls — administrators reconcile payments rather than marking them paid.
 */
export function TransactionDetailDialog({
  transactionId,
  onOpenChange,
}: TransactionDetailDialogProps) {
  const open = transactionId !== null
  const { data, error, isLoading, refresh } = useAdminQuery<AdminTransaction>(
    transactionId ? `/transactions/${encodeURIComponent(transactionId)}` : null
  )

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={data?.transactionId ?? "Transaction details"}
      description="The gateway payment attempt, the booking it belongs to and the parties involved."
      size="lg"
      footer={
        <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
          Close
        </AdminButton>
      }
    >
      {isLoading && !data ? (
        <TransactionDetailSkeleton />
      ) : error && !data ? (
        <ErrorState
          compact
          title="We couldn’t load this transaction"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5" aria-busy={isLoading}>
          <InfoNotice icon={<Info aria-hidden="true" className="size-4" />}>
            <span className="font-semibold">Read-only record.</span> Payment
            status changes only through verified payment-gateway callbacks.
            Administrators can’t mark a payment as paid or refunded manually.
          </InfoNotice>

          <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold tracking-[0.16em] text-admin-orange uppercase">
                Transaction
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm leading-snug font-semibold break-all text-admin-ink">
                <Hash aria-hidden="true" className="size-3.5 shrink-0 text-admin-muted" />
                {data.transactionId}
              </p>
              <div className="mt-2">
                <StatusBadge tone={getTransactionStatusTone(data.status)} dot>
                  {data.status}
                </StatusBadge>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-admin-muted">
                Initiated {formatDateTime(data.createdAt)} · Last updated{" "}
                {formatDateTime(data.updatedAt)}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-admin-line bg-admin-ivory px-4 py-3 sm:text-right">
              <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                Amount
              </p>
              <p className="mt-1 font-display text-2xl leading-none font-bold tabular-nums text-admin-ink">
                {formatTaka(data.amount)}
              </p>
              <p className="mt-1 text-[11px] text-admin-muted">
                {data.currency} · {data.paymentMethod}
              </p>
            </div>
          </div>

          {data.failureReason ? (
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
                <p className="mt-0.5 whitespace-pre-line">
                  {data.failureReason}
                </p>
              </div>
            </div>
          ) : null}

          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
              <ReceiptText aria-hidden="true" className="size-3.5" />
              Payment record
            </h3>
            <div className="rounded-2xl border border-admin-line p-4">
              <DetailGrid>
                <DetailItem label="Booking number">
                  <span className="font-semibold">{data.bookingNumber}</span>
                </DetailItem>
                <DetailItem label="Payment status">
                  <StatusBadge tone={getTransactionStatusTone(data.status)} dot>
                    {data.status}
                  </StatusBadge>
                </DetailItem>
                <DetailItem label="Customer">{data.customer.name}</DetailItem>
                <DetailItem label="Catering manager">
                  {data.manager.name}
                </DetailItem>
                <DetailItem label="Amount">
                  <span className="font-semibold tabular-nums">
                    {formatTaka(data.amount)}{" "}
                    <span className="text-xs font-medium text-admin-muted">
                      {data.currency}
                    </span>
                  </span>
                </DetailItem>
                <DetailItem label="Payment method">
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard
                      aria-hidden="true"
                      className="size-3.5 text-admin-muted"
                    />
                    {data.paymentMethod}
                  </span>
                </DetailItem>
                <DetailItem label="Created">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock
                      aria-hidden="true"
                      className="size-3.5 text-admin-muted"
                    />
                    {formatDateTime(data.createdAt)}
                  </span>
                </DetailItem>
                <DetailItem label="Paid at">
                  {data.paidAt ? (
                    formatDateTime(data.paidAt)
                  ) : (
                    <DetailEmpty />
                  )}
                </DetailItem>
                <DetailItem label="Last updated" full>
                  {formatDateTime(data.updatedAt)}
                </DetailItem>
              </DetailGrid>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
