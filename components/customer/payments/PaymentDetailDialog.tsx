"use client"

import { AlertTriangle, ReceiptText, Wallet } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import { Modal } from "@/components/admin/ui/Modal"
import { ErrorState, Skeleton } from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import {
  getPaymentStatusTone,
  getTransactionStatusTone,
} from "@/constants/customer"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { formatDateTime, formatTaka } from "@/lib/admin-format"
import { getPaymentMethodLabel } from "@/lib/customer-format"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import type { CustomerTransaction } from "@/types/customer"

export interface CustomerPaymentDetailDialogProps {
  /** Transaction document id (`/payments/:id`), or `null` when closed. */
  transactionId: string | null
  onOpenChange: (open: boolean) => void
}

function DialogSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-36 rounded-2xl" />
      <span className="sr-only">Loading payment details…</span>
    </div>
  )
}

/** Read-only details for a payment owned by the signed-in customer. */
export function PaymentDetailDialog({
  transactionId,
  onOpenChange,
}: CustomerPaymentDetailDialogProps) {
  const detailQuery = useCustomerQuery<CustomerTransaction>(
    transactionId ? `/payments/${encodeURIComponent(transactionId)}` : null
  )
  const detail = detailQuery.data

  return (
    <Modal
      open={transactionId !== null}
      onOpenChange={onOpenChange}
      title={detail ? `Payment ${detail.bookingNumber}` : "Payment details"}
      description="Transaction, booking and verified payment information."
      size="lg"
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
          <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold tracking-[0.16em] text-admin-orange uppercase">
                Transaction
              </p>
              <p className="mt-1 font-mono text-sm leading-snug font-semibold break-all text-admin-ink">
                {detail.transactionId}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge tone={getTransactionStatusTone(detail.status)} dot>
                  {getPaymentStatusLabel(detail.status)}
                </StatusBadge>
                <StatusBadge tone="neutral">
                  {getPaymentMethodLabel(detail.paymentMethod)}
                </StatusBadge>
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

          <section aria-label="Booking and payment details">
            <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
              <ReceiptText aria-hidden="true" className="size-3.5" />
              Booking & payment
            </h3>
            <div className="rounded-2xl border border-admin-line p-4">
              <DetailGrid>
                <DetailItem label="Booking ID">
                  {detail.bookingNumber}
                </DetailItem>
                <DetailItem label="Package">
                  {detail.packageName ?? "Package unavailable"}
                </DetailItem>
                <DetailItem label="Catering Manager">
                  {detail.manager.name}
                </DetailItem>
                <DetailItem label="Payment method">
                  {getPaymentMethodLabel(detail.paymentMethod)}
                </DetailItem>
                <DetailItem label="Transaction ID" full>
                  <span className="font-mono text-xs break-all">
                    {detail.transactionId}
                  </span>
                </DetailItem>
                <DetailItem label="Payment date">
                  {formatDateTime(detail.paidAt ?? detail.createdAt)}
                </DetailItem>
                <DetailItem label="Status">
                  <StatusBadge tone={getPaymentStatusTone(detail.status)} dot>
                    {getPaymentStatusLabel(detail.status)}
                  </StatusBadge>
                </DetailItem>
              </DetailGrid>
            </div>
          </section>

          <p className="flex items-start gap-2 rounded-xl border border-admin-forest/15 bg-admin-forest-soft/60 px-3.5 py-3 text-xs leading-relaxed text-admin-forest">
            <Wallet aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Only server-verified payment results update a booking. Contact
              support with this transaction ID if you need help.
            </span>
          </p>
        </div>
      ) : null}
    </Modal>
  )
}
