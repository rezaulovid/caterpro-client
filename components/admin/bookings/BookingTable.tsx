"use client"

import { Eye } from "lucide-react"

import { getBookingStatusTone, getPaymentStatusTone } from "@/constants/admin"
import { formatDate, formatNumber, formatTaka } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminBooking } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { StatusBadge } from "../ui/StatusBadge"
import {
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "../ui/Table"

export interface BookingTableProps {
  bookings: readonly AdminBooking[]
  onView: (booking: AdminBooking) => void
}

/** Read-only monitoring rows for every booking across CaterPro. */
export function BookingTable({ bookings, onView }: BookingTableProps) {
  return (
    <table className={cn(tableClasses, "min-w-[1120px]")}>
      <thead className={theadClasses}>
        <tr>
          <th className={thClasses}>Booking</th>
          <th className={thClasses}>Customer</th>
          <th className={thClasses}>Package</th>
          <th className={thClasses}>Manager</th>
          <th className={thClasses}>Event</th>
          <th className={cn(thClasses, "text-right")}>Total</th>
          <th className={thClasses}>Status</th>
          <th className={cn(thClasses, "text-right")}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {bookings.map((booking) => (
          <tr key={booking.id} className={trClasses}>
            <td className={tdClasses}>
              <p className="text-[13px] font-semibold whitespace-nowrap text-admin-ink">
                {booking.bookingNumber}
              </p>
              <p className="mt-0.5 text-[11px] whitespace-nowrap text-admin-muted">
                Requested {formatDate(booking.createdAt)}
              </p>
            </td>
            <td className={tdClasses}>
              <p
                className="max-w-[170px] truncate text-[13px] font-medium text-admin-ink"
                title={booking.customer.name}
              >
                {booking.customer.name}
              </p>
              <p
                className="mt-0.5 max-w-[170px] truncate text-[11px] text-admin-muted"
                title={booking.customer.email}
              >
                {booking.customer.email}
              </p>
            </td>
            <td className={tdClasses}>
              <p
                className="max-w-[190px] truncate text-[13px] font-medium text-admin-ink"
                title={booking.package.name}
              >
                {booking.package.name}
              </p>
              <p className="mt-0.5 max-w-[190px] truncate text-[11px] text-admin-muted">
                {booking.package.category}
              </p>
            </td>
            <td className={tdClasses}>
              <p
                className="max-w-[150px] truncate text-[13px] text-admin-ink"
                title={booking.manager.name}
              >
                {booking.manager.name}
              </p>
            </td>
            <td className={tdClasses}>
              <p className="text-[13px] font-medium whitespace-nowrap text-admin-ink">
                {formatDate(booking.eventDate)}
              </p>
              <p className="mt-0.5 text-[11px] whitespace-nowrap text-admin-muted">
                {formatNumber(booking.guestCount)}{" "}
                {booking.guestCount === 1 ? "guest" : "guests"} ·{" "}
                {booking.eventType}
              </p>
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
                <StatusBadge tone={getBookingStatusTone(booking.status)} dot>
                  {booking.status}
                </StatusBadge>
                <StatusBadge tone={getPaymentStatusTone(booking.paymentStatus)}>
                  {booking.paymentStatus}
                </StatusBadge>
              </div>
            </td>
            <td className={tdClasses}>
              <div className="flex justify-end">
                <AdminButton
                  variant="secondary"
                  size="sm"
                  aria-label={`View booking ${booking.bookingNumber}`}
                  onClick={() => onView(booking)}
                >
                  <Eye aria-hidden="true" className="size-3.5" />
                  View
                </AdminButton>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
