"use client"

import Link from "next/link"
import { ArrowUpRight, CircleCheckBig, Hourglass } from "lucide-react"

import { adminRoutes, getPaymentStatusTone } from "@/constants/admin"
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

export interface AwaitingPaymentsPanelProps {
  bookings: readonly AdminBooking[]
  className?: string
}

/**
 * Completed events that have not been paid yet. Payments are only settled by
 * the customer through the gateway, so this is a read-only watch list.
 */
export function AwaitingPaymentsPanel({
  bookings,
  className,
}: AwaitingPaymentsPanelProps) {
  return (
    <SectionCard
      title="Completed events awaiting payment"
      description="These events are complete but still unpaid. Customers settle them through the payment gateway."
      icon={Hourglass}
      className={cn("overflow-hidden", className)}
      bodyClassName="px-0 pt-4 pb-0"
      action={
        <Link
          href={adminRoutes.bookings}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          View bookings
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
    >
      {bookings.length === 0 ? (
        <div className="px-5 pb-5 sm:px-6">
          <EmptyState
            icon={CircleCheckBig}
            title="Every completed event is paid"
            description="There are no completed bookings waiting on payment right now."
            compact
          />
        </div>
      ) : (
        <div className="admin-scroll overflow-x-auto">
          <table className={cn(tableClasses, "min-w-[860px]")}>
            <thead className={theadClasses}>
              <tr>
                <th className={thClasses}>Booking</th>
                <th className={thClasses}>Customer</th>
                <th className={thClasses}>Package</th>
                <th className={thClasses}>Manager</th>
                <th className={thClasses}>Event date</th>
                <th className={cn(thClasses, "text-right")}>Total</th>
                <th className={thClasses}>Payment</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className={trClasses}>
                  <td className={cn(tdClasses, "font-semibold whitespace-nowrap")}>
                    {booking.bookingNumber}
                  </td>
                  <td className={tdClasses}>
                    <p className="text-[13px] font-medium text-admin-ink">
                      {booking.customer.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-admin-muted">
                      {booking.customer.email}
                    </p>
                  </td>
                  <td className={tdClasses}>{booking.package.name}</td>
                  <td className={tdClasses}>{booking.manager.name}</td>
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
                    <StatusBadge tone={getPaymentStatusTone(booking.paymentStatus)} dot>
                      {booking.paymentStatus}
                    </StatusBadge>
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
