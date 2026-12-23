"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef } from "react"
import {
  ArrowRight,
  Ban,
  CalendarCheck,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Copy,
  LayoutDashboard,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react"

import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import { Skeleton } from "@/components/admin/ui/States"
import { useToast } from "@/components/admin/ui/Toast"
import { customerRoutes } from "@/constants/customer"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { formatDateTime, formatTaka } from "@/lib/admin-format"
import { buildCustomerQueryString } from "@/lib/customer-api"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import { cn } from "@/lib/utils"
import type { CustomerListEnvelope, CustomerTransaction } from "@/types/customer"

export type PaymentResultKind = "success" | "failed" | "cancelled"
type PaymentOutcome = "success" | "failed" | "cancelled" | "pending" | "refunded"

const OUTCOME_COPY: Record<
  PaymentOutcome,
  {
    eyebrow: string
    title: string
    description: string
    icon: typeof CheckCircle2
    iconWrap: string
    pill: string
    accent: string
  }
> = {
  success: {
    eyebrow: "Payment verified",
    title: "Thank you — your payment is complete",
    description:
      "Your full booking payment was verified securely with SSLCommerz. Your booking is now marked as Paid and the receipt is available in My Payments.",
    icon: CheckCircle2,
    iconWrap: "bg-[#e6f4ec] text-[#168653] ring-[#bfe3cf]",
    pill: "bg-[#e6f4ec] text-[#116b44] ring-[#bfe3cf]",
    accent: "from-[#e6f4ec] via-admin-ivory to-admin-ivory",
  },
  failed: {
    eyebrow: "Payment not completed",
    title: "Your payment didn’t go through",
    description:
      "The payment was not completed, so your booking has not been marked as Paid. No need to worry — you can return to your booking and start the full payment again whenever you’re ready.",
    icon: XCircle,
    iconWrap: "bg-[#fdeceb] text-[#dc4c4c] ring-[#f3c4c2]",
    pill: "bg-[#fdeceb] text-[#b33838] ring-[#f3c4c2]",
    accent: "from-[#fff1f0] via-admin-ivory to-admin-ivory",
  },
  cancelled: {
    eyebrow: "Checkout cancelled",
    title: "Payment cancelled",
    description:
      "You closed the secure checkout before completing the payment. Nothing was charged and your booking is still waiting for its full payment — you can pay any time from My Payments or your booking details.",
    icon: Ban,
    iconWrap: "bg-admin-orange-soft text-admin-orange ring-[#f1cdae]",
    pill: "bg-admin-orange-soft text-[#a9551c] ring-[#f1cdae]",
    accent: "from-[#fdf4ec] via-admin-ivory to-admin-ivory",
  },
  pending: {
    eyebrow: "Verification pending",
    title: "We’re confirming your payment",
    description:
      "The payment result has not been confirmed yet. CaterPro will show it as successful only after the server verifies the transaction with SSLCommerz.",
    icon: Clock3,
    iconWrap: "bg-admin-orange-soft text-admin-orange ring-[#f1cdae]",
    pill: "bg-admin-orange-soft text-[#a9551c] ring-[#f1cdae]",
    accent: "from-[#fdf4ec] via-admin-ivory to-admin-ivory",
  },
  refunded: {
    eyebrow: "Payment refunded",
    title: "This transaction was refunded",
    description:
      "The server reports that this transaction has been refunded. Review your payment history or contact CaterPro support if you have questions.",
    icon: CircleAlert,
    iconWrap: "bg-admin-orange-soft text-admin-orange ring-[#f1cdae]",
    pill: "bg-admin-orange-soft text-[#a9551c] ring-[#f1cdae]",
    accent: "from-[#fdf4ec] via-admin-ivory to-admin-ivory",
  },
}

export interface PaymentResultViewProps {
  kind: PaymentResultKind
}

/**
 * The redirect URL is not proof of payment. This screen resolves the
 * customer-owned transaction from the API and only displays success when its
 * persisted status is Paid.
 */
export function PaymentResultView({ kind }: PaymentResultViewProps) {
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const transactionId = searchParams.get("transactionId")?.trim() || null
  const transactionPath = useMemo(
    () =>
      transactionId
        ? `/payments${buildCustomerQueryString({
            search: transactionId,
            page: 1,
            limit: 10,
            sort: "newest",
          })}`
        : null,
    [transactionId]
  )
  const transactionQuery = useCustomerQuery<
    CustomerListEnvelope<CustomerTransaction>
  >(transactionPath, { raw: true })
  const transaction =
    transactionQuery.data?.data.find(
      (item) => item.transactionId === transactionId
    ) ?? null
  const verificationAttempts = useRef({ transactionId, count: 0 })
  const refreshTransaction = transactionQuery.refresh
  const isVerifying = transactionQuery.isLoading

  useEffect(() => {
    if (verificationAttempts.current.transactionId !== transactionId) {
      verificationAttempts.current = { transactionId, count: 0 }
    }
    if (
      transaction?.status !== "Pending" ||
      isVerifying ||
      verificationAttempts.current.count >= 15
    ) {
      return
    }
    const timeout = window.setTimeout(() => {
      verificationAttempts.current.count += 1
      refreshTransaction()
    }, 2000)
    return () => window.clearTimeout(timeout)
  }, [isVerifying, refreshTransaction, transaction?.status, transactionId])

  const outcome: PaymentOutcome =
    transaction?.status === "Paid"
      ? "success"
      : transaction?.status === "Refunded"
        ? "refunded"
        : transaction?.status === "Failed"
          ? kind === "cancelled"
            ? "cancelled"
            : "failed"
          : kind === "cancelled"
            ? "cancelled"
            : kind === "failed"
              ? "failed"
              : "pending"
  const reason =
    transaction?.status === "Failed" ? transaction.failureReason : null
  const copy = OUTCOME_COPY[outcome]
  const OutcomeIcon = copy.icon
  const announcedOutcome = useRef<PaymentOutcome | null>(null)

  useEffect(() => {
    if (announcedOutcome.current === outcome) return
    announcedOutcome.current = outcome

    if (outcome === "success") {
      toast({
        title: "Payment successful",
        description: "SSLCommerz payment was verified by CaterPro.",
        variant: "success",
      })
    } else if (outcome === "failed" || outcome === "cancelled") {
      toast({
        title: outcome === "cancelled" ? "Payment cancelled" : "Payment failed",
        description:
          outcome === "cancelled"
            ? "The secure checkout was cancelled."
            : "The payment was not completed.",
        variant: "error",
      })
    }
  }, [outcome, toast, transactionId])

  const handleCopyTransactionId = async () => {
    if (!transactionId) return
    try {
      await navigator.clipboard.writeText(transactionId)
      toast({
        title: "Transaction ID copied",
        description: transactionId,
        variant: "success",
      })
    } catch {
      toast({
        title: "Couldn’t copy automatically",
        description: "Select the transaction ID and copy it manually.",
        variant: "error",
      })
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-admin-surface text-admin-ink">
      <header className="border-b border-admin-line/80 bg-admin-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href={customerRoutes.website}
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
            aria-label="CaterPro home"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-admin-forest font-display text-lg font-bold text-admin-cream shadow-[0_10px_20px_-12px_rgba(25,61,50,0.9)]">
              C
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg font-semibold tracking-[-0.01em] text-admin-forest">
                CaterPro
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.16em] text-admin-muted uppercase">
                Secure Payments
              </span>
            </span>
          </Link>
          <Link
            href={customerRoutes.overview}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
          >
            <LayoutDashboard aria-hidden="true" className="size-3.5" />
            Customer Dashboard
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center sm:px-6 sm:py-14">
        <div className="w-full max-w-xl">
          <section
            aria-labelledby="payment-result-title"
            className="overflow-hidden rounded-3xl border border-admin-line bg-admin-ivory shadow-admin-pop"
          >
            <div
              className={cn(
                "relative border-b border-admin-line/70 bg-gradient-to-b px-6 pt-8 pb-7 text-center sm:px-10",
                copy.accent
              )}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.05] [background-image:radial-gradient(circle_at_1px_1px,#193d32_1px,transparent_0)] [background-size:18px_18px]"
              />
              <span
                className={cn(
                  "relative mx-auto inline-flex size-16 items-center justify-center rounded-full ring-4",
                  copy.iconWrap
                )}
              >
                <OutcomeIcon aria-hidden="true" className="size-8" strokeWidth={2.2} />
              </span>
              <p className="relative mt-4 text-[11px] font-bold tracking-[0.18em] text-admin-muted uppercase">
                {copy.eyebrow}
              </p>
              <h1
                id="payment-result-title"
                className="relative mt-1.5 font-display text-[1.65rem] leading-tight font-semibold tracking-[-0.01em] text-admin-ink sm:text-[1.9rem]"
              >
                {copy.title}
              </h1>
              <p className="relative mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-admin-muted">
                {copy.description}
              </p>
            </div>

            <div className="space-y-5 px-6 py-6 sm:px-10 sm:py-7">
              {transactionId ? (
                <dl className="space-y-3 rounded-2xl border border-admin-line bg-admin-cream/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                      Payment status
                    </dt>
                    <dd>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
                          copy.pill
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-current"
                        />
                        {transaction
                          ? getPaymentStatusLabel(transaction.status)
                          : transactionQuery.error
                            ? "Unable to verify"
                            : "Verifying"}
                      </span>
                    </dd>
                  </div>

                  {transaction ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-admin-line/70 pt-3">
                        <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                          Booking ID
                        </dt>
                        <dd className="text-right text-[13px] font-semibold text-admin-ink">
                          {transaction.bookingNumber}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-admin-line/70 pt-3">
                        <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                          {transaction.status === "Paid"
                            ? "Paid Amount"
                            : "Amount"}
                        </dt>
                        <dd className="text-right text-[13px] font-semibold text-admin-ink">
                          {transaction.currency === "BDT"
                            ? formatTaka(transaction.amount)
                            : `${transaction.amount.toLocaleString("en-BD", { maximumFractionDigits: 2 })} ${transaction.currency}`}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-admin-line/70 pt-3">
                        <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                          Transaction Date
                        </dt>
                        <dd className="text-right text-[13px] font-medium text-admin-ink">
                          {formatDateTime(
                            transaction.paidAt ?? transaction.createdAt
                          )}
                        </dd>
                      </div>
                    </>
                  ) : null}

                  {transactionId ? (
                    <div className="border-t border-admin-line/70 pt-3">
                      <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                        Transaction ID
                      </dt>
                      <dd className="mt-1.5 flex items-start justify-between gap-2">
                        <span className="min-w-0 text-[13px] font-semibold break-all text-admin-ink">
                          {transactionId}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyTransactionId()}
                          aria-label="Copy transaction ID"
                          title="Copy transaction ID"
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-admin-line bg-admin-ivory text-admin-muted transition-colors hover:bg-admin-cream hover:text-admin-ink focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
                        >
                          <Copy aria-hidden="true" className="size-3.5" />
                        </button>
                      </dd>
                    </div>
                  ) : null}

                  {reason ? (
                    <div className="border-t border-admin-line/70 pt-3">
                      <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                        Payment failure reason
                      </dt>
                      <dd
                        className={cn(
                          "mt-1.5 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed",
                          "border-[#f3c4c2] bg-[#fff8f7] text-admin-ink"
                        )}
                      >
                        <Clock3
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0"
                        />
                        <span>{reason}</span>
                      </dd>
                    </div>
                  ) : null}
                  {transactionQuery.error ? (
                    <div
                      role="alert"
                      className="border-t border-admin-line/70 pt-3 text-xs leading-relaxed text-[#b33838]"
                    >
                      We couldn’t verify this transaction:{" "}
                      {transactionQuery.error}
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="flex items-start gap-2 rounded-2xl border border-admin-line bg-admin-cream/40 px-4 py-3.5 text-xs leading-relaxed text-admin-muted">
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  No transaction reference was included in this redirect. Open My
                  Payments to see the latest verified status of all your
                  transactions.
                </p>
              )}

              {outcome === "pending" && transactionId ? (
                <AdminButton
                  variant="secondary"
                  className="w-full"
                  disabled={transactionQuery.isLoading}
                  onClick={transactionQuery.refresh}
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={cn(
                      "size-4",
                      transactionQuery.isLoading && "animate-spin"
                    )}
                  />
                  Refresh verified status
                </AdminButton>
              ) : null}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href={customerRoutes.payments}
                  className={cn(
                    adminButtonVariants({ variant: "primary", size: "lg" }),
                    "w-full sm:flex-1"
                  )}
                >
                  <ReceiptText aria-hidden="true" className="size-4" />
                  {outcome === "success" ? "View My Payments" : "Go to My Payments"}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href={customerRoutes.bookings}
                  className={cn(
                    adminButtonVariants({ variant: "secondary", size: "lg" }),
                    "w-full sm:flex-1"
                  )}
                >
                  <CalendarCheck aria-hidden="true" className="size-4" />
                  My Bookings
                </Link>
              </div>

              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-admin-muted">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0 text-admin-forest"
                />
                <span>
                  Payment statuses are confirmed by the CaterPro server after
                  verifying the transaction with SSLCommerz. If you believe a
                  payment was completed but isn’t reflected in My Payments,
                  refresh that page or contact CaterPro support with your
                  transaction ID.
                </span>
              </p>
            </div>
          </section>

          <p className="mt-5 text-center text-[11px] text-admin-muted">
            CaterPro never stores card details. Payments are processed by
            SSLCommerz’s secure checkout.
          </p>
        </div>
      </main>
    </div>
  )
}

/** Suspense fallback for the payment result route. */
export function PaymentResultFallback() {
  return (
    <div className="flex min-h-svh flex-col bg-admin-surface">
      <div className="h-16 border-b border-admin-line/80 bg-admin-ivory" />
      <div
        role="status"
        aria-label="Loading payment result"
        className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center sm:px-6"
      >
        <div className="w-full max-w-xl rounded-3xl border border-admin-line bg-admin-ivory p-8 shadow-admin-pop">
          <Skeleton className="mx-auto size-16 rounded-full" />
          <Skeleton className="mx-auto mt-5 h-7 w-72 max-w-full" />
          <Skeleton className="mx-auto mt-3 h-4 w-full max-w-md" />
          <Skeleton className="mx-auto mt-2 h-4 w-4/5 max-w-sm" />
          <Skeleton className="mt-7 h-28 w-full rounded-2xl" />
          <div className="mt-6 flex gap-3">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 flex-1 rounded-xl" />
          </div>
          <span className="sr-only">Loading payment result…</span>
        </div>
      </div>
    </div>
  )
}
