"use client"

import Link from "next/link"
import { ArrowUpRight, CalendarCheck, Eye, UtensilsCrossed } from "lucide-react"

import { EmptyState } from "@/components/admin/ui/States"
import { SectionCard } from "@/components/admin/ui/SectionCard"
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
import {
  customerBookingDetailsRoute,
  customerRoutes,
  getBookingStatusTone,
  getPaymentStatusTone,
} from "@/constants/customer"
import { formatDate, formatNumber, formatTaka } from "@/lib/admin-format"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import type { CustomerBooking } from "@/types/customer"
import { cn } from "@/lib/utils"

export interface RecentBookingsPanelProps {
  bookings: readonly CustomerBooking[]
  className?: string
}

/**
 * The signed-in customer's newest booking requests with package image, event
 * details, amounts and both statuses. Links to the full bookings workspace.
 */
export function RecentBookingsPanel({
  bookings,
  className,
}: RecentBookingsPanelProps) {
  return (
    <SectionCard
      title="Recent Bookings"
      description="Your latest catering requests and where each one stands right now."
      icon={CalendarCheck}
      className={className}
      bodyClassName="px-0 pt-4 pb-0"
      action={
        <Link
          href={customerRoutes.bookings}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          View All
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
    >
      {bookings.length === 0 ? (
        <div className="px-5 pb-5 sm:px-6">
          <EmptyState
            icon={CalendarCheck}
            title="No bookings yet"
            description="When you request a catering package, your booking will appear here so you can track every step."
            action={
              <Link
                href={customerRoutes.packages}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-admin-forest px-4 text-xs font-semibold text-admin-ivory transition-colors hover:bg-admin-forest-dark focus-visible:ring-4 focus-visible:ring-admin-forest/20 focus-visible:outline-none"
              >
                <UtensilsCrossed aria-hidden="true" className="size-3.5" />
                Explore Packages
              </Link>
            }
          />
        </div>
      ) : (
        <TableShell className="rounded-none border-x-0 border-b-0 shadow-none">
          <table className={cn(tableClasses, "min-w-[1040px]")}>
            <thead className={theadClasses}>
              <tr>
                <th className={thClasses}>Booking ID</th>
                <th className={thClasses}>Package Image</th>
                <th className={thClasses}>Package Name</th>
                <th className={thClasses}>Event Date</th>
                <th className={cn(thClasses, "text-right")}>Guest Count</th>
                <th className={cn(thClasses, "text-right")}>Total Amount</th>
                <th className={thClasses}>Booking Status</th>
                <th className={thClasses}>Payment Status</th>
                <th className={cn(thClasses, "text-right")}>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className={trClasses}>
                  <td className={tdClasses}>
                    <p className="text-[13px] font-semibold whitespace-nowrap text-admin-ink">
                      {booking.bookingNumber}
                    </p>
                    <p className="mt-0.5 text-[11px] text-admin-muted">
                      Requested {formatDate(booking.createdAt)}
                    </p>
                  </td>
                  <td className={tdClasses}>
                    <Thumbnail
                      src={booking.package.image}
                      alt={`${booking.package.name} catering package`}
                      className="size-12 rounded-xl"
                    />
                  </td>
                  <td className={tdClasses}>
                    <p className="max-w-[200px] truncate text-[13px] font-medium text-admin-ink">
                      {booking.package.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-admin-muted">
                      {booking.package.category} · {booking.eventType}
                    </p>
                  </td>
                  <td className={cn(tdClasses, "whitespace-nowrap")}>
                    {formatDate(booking.eventDate)}
                  </td>
                  <td
                    className={cn(
                      tdClasses,
                      "text-right whitespace-nowrap tabular-nums"
                    )}
                  >
                    {formatNumber(booking.guestCount)}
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
                    <StatusBadge
                      tone={getBookingStatusTone(booking.status)}
                      dot
                    >
                      {booking.status}
                    </StatusBadge>
                  </td>
                  <td className={tdClasses}>
                    <StatusBadge
                      tone={getPaymentStatusTone(booking.paymentStatus)}
                    >
                      {getPaymentStatusLabel(
                        booking.paymentStatus,
                        booking.status
                      )}
                    </StatusBadge>
                  </td>
                  <td className={cn(tdClasses, "text-right")}>
                    <Link
                      href={customerBookingDetailsRoute(booking.id)}
                      aria-label={`View booking ${booking.bookingNumber}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-admin-line bg-admin-ivory px-2.5 text-xs font-semibold text-admin-ink transition-colors hover:bg-admin-cream focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
                    >
                      <Eye aria-hidden="true" className="size-3.5" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}
    </SectionCard>
  )
}
