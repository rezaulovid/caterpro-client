import type { Metadata } from "next"

import { BookingsView } from "@/components/admin/bookings/BookingsView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Bookings",
  description:
    "Monitor every catering booking, its event details, package snapshot, payment summary and status history.",
}

/** `/dashboard/admin/bookings` — read-only booking monitoring. */
export default function AdminBookingsPage() {
  return <BookingsView />
}
