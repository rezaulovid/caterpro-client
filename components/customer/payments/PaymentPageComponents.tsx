import type { ReactNode } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  Hash,
  Info,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react"

import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { PackageImage } from "@/components/customer/packages/PackageImage"
import { getPaymentStatusTone } from "@/constants/admin"
import { customerBookingDetailsRoute } from "@/constants/customer"
import { formatDate, formatNumber, formatTaka } from "@/lib/admin-format"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import { cn } from "@/lib/utils"
import type { CustomerBooking } from "@/types/customer"

export function PaymentPageHeader({
  booking,
}: {
  booking?: CustomerBooking
}) {
  return (
    <header className="relative isolate overflow-hidden rounded-[1.4rem] bg-admin-forest px-5 py-6 text-admin-ivory shadow-admin-pop sm:px-8 sm:py-7 lg:px-10">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:radial-gradient(circle_at_1px_1px,#f5f0e5_1px,transparent_0)] [background-size:22px_22px] opacity-20"
      />
      <div className="absolute -top-20 -right-10 -z-10 size-56 rounded-full border-[28px] border-white/5" />
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.2em] text-admin-cream/75 uppercase">
            Secure checkout
          </p>
          <h1 className="mt-1 font-display text-3xl leading-tight font-semibold tracking-[-0.02em] sm:text-4xl">
            Complete Your Payment
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-admin-cream/85 sm:text-base">
            Securely complete your catering booking.
          </p>
          {booking ? (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-admin-cream/85">
                <Hash aria-hidden="true" className="size-3.5" />
                Booking {booking.bookingNumber}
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
              <BookingDetailsBackLink bookingId={booking.id} />
            </div>
          ) : null}
        </div>
        <div className="flex max-w-sm items-center gap-3 border-t border-white/20 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
            <ShieldCheck aria-hidden="true" className="size-6" />
          </span>
          <p className="text-sm leading-relaxed font-medium">
            Your payment is secure and encrypted.
          </p>
        </div>
      </div>
    </header>
  )
}

export function BookingSummaryCard({ booking }: { booking: CustomerBooking }) {
  const completed = booking.status === "Completed"

  return (
    <section
      aria-labelledby="payment-booking-summary-title"
      className="rounded-[1.35rem] border border-admin-line bg-admin-ivory p-4 shadow-admin-card sm:p-6"
    >
      <h2
        id="payment-booking-summary-title"
        className="flex items-center gap-2.5 font-display text-xl font-semibold text-admin-forest"
      >
        <CalendarDays aria-hidden="true" className="size-5 text-admin-orange" />
        Booking Summary
      </h2>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row">
        <PackageImage
          src={booking.package.image}
          alt={`${booking.package.name} catering package`}
          className="h-48 w-full shrink-0 rounded-xl sm:h-32 sm:w-40"
          sizes="(max-width: 640px) 100vw, 320px"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg leading-snug font-semibold text-admin-ink">
            {booking.package.name}
          </h3>
          <span className="mt-1 inline-flex max-w-full items-center rounded-full bg-admin-forest-soft px-2.5 py-1 text-[11px] font-semibold text-admin-forest">
            {booking.package.category}
          </span>
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-admin-muted">
            {booking.package.description || "Package description unavailable."}
          </p>
        </div>
      </div>

      <dl className="mt-5 space-y-3 border-t border-admin-line/80 pt-4 text-[13px]">
        <SummaryRow
          icon={Hash}
          label="Booking ID"
          value={booking.bookingNumber}
        />
        <SummaryRow
          icon={UserRound}
          label="Customer"
          value={booking.customer.name}
        />
        <SummaryRow
          icon={Mail}
          label="Contact"
          value={booking.customer.email}
        />
        <SummaryRow
          icon={UsersRound}
          label="Guest count"
          value={`${formatNumber(booking.guestCount)} people`}
        />
        <SummaryRow
          icon={CalendarDays}
          label="Event date"
          value={formatDate(booking.eventDate)}
        />
        <SummaryRow
          icon={MapPin}
          label="Event location"
          value={booking.location}
        />
      </dl>

      <BookingPriceSummary booking={booking} />

      <div
        className={cn(
          "mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed",
          completed
            ? "border-[#bfe3cf] bg-[#f2fbf6] text-[#116b44]"
            : "border-[#f1d8a8] bg-[#fdf7ea] text-[#805717]"
        )}
      >
        {completed ? (
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        ) : (
          <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        )}
        <span>
          {completed
            ? "Your event is marked Completed. Payment is now available."
            : "Payment will be available after your booking is marked as Completed by the catering manager."}
        </span>
      </div>
    </section>
  )
}

export function BookingPriceSummary({ booking }: { booking: CustomerBooking }) {
  return (
    <dl className="mt-4 space-y-2 border-t border-admin-line/80 pt-4 text-[13px]">
      <div className="flex items-center justify-between gap-3">
        <dt className="text-admin-muted">Package price</dt>
        <dd className="font-semibold whitespace-nowrap text-admin-ink">
          {formatTaka(booking.package.pricePerPerson)} / person
        </dd>
      </div>
      <div className="flex items-center justify-between gap-3">
        <dt className="text-admin-muted">Guests</dt>
        <dd className="font-semibold text-admin-ink tabular-nums">
          {formatNumber(booking.guestCount)}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-admin-forest-soft/70 px-3 py-3">
        <dt className="font-semibold text-admin-ink">Total Amount</dt>
        <dd className="font-display text-xl leading-none font-bold text-admin-forest tabular-nums sm:text-2xl">
          {formatTaka(booking.totalAmount)}
        </dd>
      </div>
      <p className="text-right text-[10px] text-admin-muted">
        Verified booking total · calculated by CaterPro
      </p>
    </dl>
  )
}

export function PaymentMethodCard({ children }: { children: ReactNode }) {
  return (
    <section
      aria-labelledby="payment-method-title"
      className="rounded-[1.35rem] border border-admin-line bg-admin-ivory p-4 shadow-admin-card sm:p-6"
    >
      <h2
        id="payment-method-title"
        className="flex items-center gap-2.5 font-display text-xl font-semibold text-admin-forest"
      >
        <CreditCard aria-hidden="true" className="size-5 text-admin-forest" />
        Payment Method
      </h2>

      <div className="mt-4 rounded-xl border border-[#d6e5f1] bg-[#edf6fd] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            aria-label="SSLCommerz hosted checkout"
            className="font-display text-2xl font-bold tracking-tight text-[#1761a9] sm:text-3xl"
          >
            SSLCommerz
          </div>
          <p className="text-sm font-semibold text-admin-ink">
            Secure hosted checkout
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-admin-muted">
          Available payment options are shown by SSLCommerz at checkout and
          depend on the merchant account configuration.
        </p>
      </div>

      <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#f1d8a8] bg-[#fdf4e2] px-3.5 py-3 text-xs leading-relaxed text-admin-ink">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-admin-orange"
        />
        <p>
          You will be redirected to SSLCommerz secure payment gateway to
          complete your payment.
        </p>
      </div>

      <PaymentSecurityNotice />
      <div className="mt-5 space-y-3">{children}</div>
    </section>
  )
}

export function PaymentSecurityNotice() {
  return (
    <div className="mt-3 space-y-2.5">
      <div className="grid gap-2 sm:grid-cols-3">
        <SecurityPoint
          icon={ShieldCheck}
          title="Secure Payment"
          description="Protected checkout"
        />
        <SecurityPoint
          icon={LockKeyhole}
          title="Encrypted"
          description="Secure transaction"
        />
        <SecurityPoint
          icon={CreditCard}
          title="Trusted Gateway"
          description="SSLCommerz hosted"
        />
      </div>
      <p className="flex items-start gap-2.5 rounded-xl border border-admin-line bg-admin-cream/45 px-3.5 py-3 text-xs leading-relaxed text-admin-muted">
        <LockKeyhole
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-admin-forest"
        />
        <span>
          CaterPro never collects or stores card credentials. Payment details
          are entered only on SSLCommerz’s hosted checkout.
        </span>
      </p>
    </div>
  )
}

function SecurityPoint({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ShieldCheck
  title: string
  description: string
}) {
  return (
    <div className="rounded-xl border border-admin-line bg-admin-cream/35 px-3 py-3">
      <Icon
        aria-hidden="true"
        className="size-4 text-admin-forest"
      />
      <p className="mt-2 text-[11px] font-semibold text-admin-ink">{title}</p>
      <p className="mt-0.5 text-[10px] leading-relaxed text-admin-muted">
        {description}
      </p>
    </div>
  )
}

export function PayNowButton({
  amount,
  isLoading,
  retry,
  onClick,
}: {
  amount: number
  isLoading: boolean
  retry: boolean
  onClick: () => void
}) {
  return (
    <AdminButton
      variant="primary"
      size="lg"
      className="w-full"
      loading={isLoading}
      disabled={isLoading}
      onClick={onClick}
    >
      {!isLoading ? (
        <LockKeyhole aria-hidden="true" className="size-4" />
      ) : null}
      {isLoading
        ? "Starting secure payment…"
        : retry
          ? `Retry Payment · ${formatTaka(amount)}`
          : `Pay ${formatTaka(amount)} Now`}
    </AdminButton>
  )
}

export function PaymentStatusDisplay({
  kind,
  title,
  message,
}: {
  kind: "success" | "warning" | "error" | "info"
  title: string
  message: string
}) {
  const Icon =
    kind === "success"
      ? CheckCircle2
      : kind === "warning"
        ? Clock3
        : kind === "error"
          ? CircleAlert
          : ShieldCheck
  const style =
    kind === "success"
      ? "border-[#bfe3cf] bg-[#f2fbf6] text-[#116b44]"
      : kind === "warning"
        ? "border-[#f1d8a8] bg-[#fdf7ea] text-[#805717]"
        : kind === "error"
          ? "border-[#f3c4c2] bg-[#fff6f5] text-[#b33838]"
          : "border-admin-line bg-admin-cream/45 text-admin-forest"

  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-3.5 py-3",
        style
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-relaxed">{message}</p>
      </div>
    </div>
  )
}

export function BookingDetailsBackLink({ bookingId }: { bookingId: string }) {
  return (
    <Link
      href={customerBookingDetailsRoute(bookingId)}
      className={cn(
        adminButtonVariants({ variant: "secondary", size: "md" }),
        "w-full sm:mx-auto sm:w-auto"
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to Booking Details
    </Link>
  )
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UsersRound
  label: string
  value: string
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="flex min-w-0 items-center gap-2 text-admin-muted">
        <Icon
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-admin-forest"
        />
        {label}
      </dt>
      <dd className="max-w-[65%] text-right font-medium break-words text-admin-ink">
        {value}
      </dd>
    </div>
  )
}
