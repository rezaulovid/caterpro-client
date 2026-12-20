import Link from "next/link"
import { ArrowUpRight, CalendarCheck } from "lucide-react"

import {
  adminRoutes,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/constants/admin"
import { formatDate, formatTaka } from "@/lib/admin-format"
import type { AdminBooking } from "@/types/admin"
import { cn } from "@/lib/utils"

import { SectionCard } from "../ui/SectionCard"
import { EmptyState } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"
import {
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "../ui/Table"

export interface RecentBookingsPanelProps {
  bookings: readonly AdminBooking[]
  className?: string
}

/** Latest bookings across the platform, read-only for monitoring. */
export function RecentBookingsPanel({
  bookings,
  className,
}: RecentBookingsPanelProps) {
  return (
    <SectionCard
      title="Recent bookings"
      description="The newest booking requests across every catering manager."
      icon={CalendarCheck}
      className={cn("overflow-hidden", className)}
      bodyClassName="px-0 pt-4 pb-0"
      action={
        <Link
          href={adminRoutes.bookings}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          View all bookings
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
    >
      {bookings.length === 0 ? (
        <div className="px-5 pb-5 sm:px-6">
          <EmptyState
            icon={CalendarCheck}
            title="No bookings yet"
            description="New booking requests will show up here as customers reserve packages."
            compact
          />
        </div>
      ) : (
        <div className="admin-scroll overflow-x-auto">
          <table className={cn(tableClasses, "min-w-[920px]")}>
            <thead className={theadClasses}>
              <tr>
                <th className={thClasses}>Booking</th>
                <th className={thClasses}>Customer</th>
                <th className={thClasses}>Package</th>
                <th className={thClasses}>Event date</th>
                <th className={cn(thClasses, "text-right")}>Total</th>
                <th className={thClasses}>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className={trClasses}>
                  <td className={tdClasses}>
                    <p className="text-[13px] font-semibold text-admin-ink">
                      {booking.bookingNumber}
                    </p>
                    <p className="mt-0.5 text-[11px] text-admin-muted">
                      {formatDate(booking.createdAt)}
                    </p>
                  </td>
                  <td className={tdClasses}>
                    <p className="text-[13px] font-medium text-admin-ink">
                      {booking.customer.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-admin-muted">
                      {booking.customer.email}
                    </p>
                  </td>
                  <td className={tdClasses}>
                    <p className="text-[13px] font-medium text-admin-ink">
                      {booking.package.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-admin-muted">
                      {booking.package.category}
                    </p>
                  </td>
                  <td className={cn(tdClasses, "whitespace-nowrap")}>
                    {formatDate(booking.eventDate)}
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
                    <div className="flex flex-col items-start gap-1.5">
                      <StatusBadge
                        tone={getBookingStatusTone(booking.status)}
                        dot
                      >
                        {booking.status}
                      </StatusBadge>
                      <StatusBadge
                        tone={getPaymentStatusTone(booking.paymentStatus)}
                      >
                        {booking.paymentStatus}
                      </StatusBadge>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}
