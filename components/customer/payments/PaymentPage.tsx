"use client"

import Link from "next/link"
import { ArrowRight, RefreshCw } from "lucide-react"

import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import { Skeleton } from "@/components/admin/ui/States"
import { ToastProvider } from "@/components/admin/ui/Toast"
import {
  BookingDetailsBackLink,
  BookingSummaryCard,
  PaymentMethodCard,
  PaymentPageHeader,
  PaymentStatusDisplay,
  PayNowButton,
} from "@/components/customer/payments/PaymentPageComponents"
import { customerRoutes } from "@/constants/customer"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import { useInitiatePayment } from "@/hooks/use-initiate-payment"
import {
  getPaymentStatusLabel,
  canPayCustomerBooking,
} from "@/lib/payment-format"
import { cn } from "@/lib/utils"
import type { CustomerBooking } from "@/types/customer"

function PaymentPageSkeleton() {
  return (
    <div
      className="grid gap-5 lg:grid-cols-2"
      role="status"
      aria-label="Loading booking"
    >
      <div className="rounded-[1.35rem] border border-admin-line bg-admin-ivory p-5 shadow-admin-card">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="mt-5 h-40 w-full rounded-xl" />
        <Skeleton className="mt-5 h-4 w-full" />
        <Skeleton className="mt-3 h-4 w-4/5" />
        <Skeleton className="mt-6 h-24 w-full rounded-xl" />
        <span className="sr-only">Loading Booking…</span>
      </div>
      <div className="rounded-[1.35rem] border border-admin-line bg-admin-ivory p-5 shadow-admin-card">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="mt-5 h-32 w-full rounded-xl" />
        <Skeleton className="mt-4 h-14 w-full rounded-xl" />
        <Skeleton className="mt-4 h-11 w-full rounded-xl" />
      </div>
    </div>
  )
}

function getLoadErrorKind(error: string) {
  if (/not found/i.test(error)) return "not-found"
  if (/sign in|session/i.test(error)) return "authentication"
  if (/permission|customer access|access to this booking/i.test(error)) {
    return "access"
  }
  if (/network|reach|unavailable|temporarily/i.test(error)) return "network"
  return "other"
}

export function PaymentPage({ bookingId }: { bookingId: string }) {
  return (
    <ToastProvider>
      <PaymentPageContent bookingId={bookingId} />
    </ToastProvider>
  )
}

function PaymentPageContent({ bookingId }: { bookingId: string }) {
  const validBookingId = /^[a-f\d]{24}$/i.test(bookingId)
  const bookingPath = validBookingId
    ? `/bookings/${encodeURIComponent(bookingId)}`
    : null
  const bookingQuery = useCustomerQuery<CustomerBooking>(bookingPath)
  const { payNow, pendingBookingId } = useInitiatePayment()
  const booking = bookingQuery.data
  const isPaying = booking !== null && pendingBookingId === booking.id

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      <PaymentPageHeader />

      {!validBookingId ? (
        <PaymentStatusDisplay
          kind="error"
          title="Booking Not Found"
          message="This booking link is invalid. Return to your bookings and open the correct booking before continuing."
        />
      ) : bookingQuery.isLoading ? (
        <PaymentPageSkeleton />
      ) : bookingQuery.error ? (
        <LoadError error={bookingQuery.error} onRetry={bookingQuery.refresh} />
      ) : booking ? (
        <PaymentContent
          booking={booking}
          isPaying={isPaying}
          onPay={() => void payNow(booking.id, booking.bookingNumber)}
        />
      ) : null}
    </div>
  )
}

function LoadError({ error, onRetry }: { error: string; onRetry: () => void }) {
  const kind = getLoadErrorKind(error)
  const notFound = kind === "not-found"
  const message =
    kind === "authentication"
      ? "Sign in with the customer account that owns this booking to continue."
      : kind === "access"
        ? "This booking is not available to the signed-in customer."
        : error

  return (
    <section className="mx-auto w-full max-w-2xl rounded-[1.35rem] border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-7">
      <PaymentStatusDisplay
        kind={notFound || kind === "access" ? "warning" : "error"}
        title={
          notFound
            ? "Booking Not Found"
            : kind === "authentication"
              ? "Customer Sign-In Required"
              : kind === "access"
                ? "Booking Not Available"
                : kind === "network"
                  ? "Network Error"
                  : "Unable to Load Booking"
        }
        message={
          notFound
            ? "We couldn’t find this booking. It may have been removed or the link may be incorrect."
            : message
        }
      />
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {kind === "authentication" ? (
          <Link
            href={customerRoutes.login}
            className={cn(
              adminButtonVariants({ variant: "primary", size: "md" })
            )}
          >
            Sign in to continue
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <AdminButton
            variant="secondary"
            size="md"
            onClick={onRetry}
            disabled={notFound || kind === "access"}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Try again
          </AdminButton>
        )}
        <Link
          href={customerRoutes.bookings}
          className={cn(
            adminButtonVariants({ variant: "secondary", size: "md" })
          )}
        >
          My Bookings
        </Link>
      </div>
    </section>
  )
}

function PaymentContent({
  booking,
  isPaying,
  onPay,
}: {
  booking: CustomerBooking
  isPaying: boolean
  onPay: () => void
}) {
  const canPay = canPayCustomerBooking(booking)
  const alreadyPaid = booking.paymentStatus === "Paid"
  const previousAttemptFailed =
    booking.paymentStatus === "Failed" || booking.payment?.status === "Failed"
  const previousAttemptPending =
    booking.paymentStatus === "Pending" || booking.payment?.status === "Pending"

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <BookingSummaryCard booking={booking} />

      <PaymentMethodCard>
        {isPaying ? (
          <PaymentStatusDisplay
            kind="info"
            title="Payment Processing"
            message="We’re creating your secure SSLCommerz checkout. Please wait while we redirect you."
          />
        ) : alreadyPaid ? (
          <>
            <PaymentStatusDisplay
              kind="success"
              title="Payment Already Completed"
              message={`This booking is already paid. Verified status: ${getPaymentStatusLabel(booking.paymentStatus)}.`}
            />
            <Link
              href={customerRoutes.payments}
              className={cn(
                adminButtonVariants({ variant: "primary", size: "lg" }),
                "w-full"
              )}
            >
              View My Payments
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </>
        ) : booking.status !== "Completed" ? (
          <PaymentStatusDisplay
            kind="warning"
            title="Booking Not Eligible"
            message={`Your booking is currently ${booking.status}. Payment becomes available after the catering manager marks it Completed.`}
          />
        ) : canPay ? (
          <>
            {previousAttemptFailed ? (
              <PaymentStatusDisplay
                kind="warning"
                title="Payment Failed"
                message="Your last payment attempt was not completed. You can safely retry; the backend will create and verify a new transaction."
              />
            ) : previousAttemptPending ? (
              <PaymentStatusDisplay
                kind="warning"
                title="Previous Attempt Awaiting Confirmation"
                message="The server allows a new attempt only after rechecking this booking. Payment will be shown as successful only after gateway verification."
              />
            ) : (
              <PaymentStatusDisplay
                kind="success"
                title="Payment Ready"
                message="Your booking is completed and eligible for the full payment."
              />
            )}
            <PayNowButton
              amount={booking.totalAmount}
              isLoading={isPaying}
              retry={previousAttemptFailed || previousAttemptPending}
              onClick={onPay}
            />
          </>
        ) : (
          <PaymentStatusDisplay
            kind="warning"
            title="Payment Not Available"
            message="Payment is not currently available for this booking. Return to booking details and try again after its status updates, or contact CaterPro support if you believe this is an error."
          />
        )}

        <div className="flex justify-center border-t border-admin-line/80 pt-4">
          <BookingDetailsBackLink bookingId={booking.id} />
        </div>

        {booking.paymentStatus === "Paid" ? (
          <p className="sr-only">Payment Successful</p>
        ) : null}
      </PaymentMethodCard>
    </div>
  )
}
