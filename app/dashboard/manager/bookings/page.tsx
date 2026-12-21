import type { Metadata } from "next"

import { ManagerBookingsView } from "@/components/manager/bookings/ManagerBookingsView"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Booking Requests",
  description:
    "Review, search and respond to customer booking requests for your catering packages.",
}

/** `/dashboard/manager/bookings` — booking request inbox. */
export default function ManagerBookingsPage() {
  return <ManagerBookingsView />
}
