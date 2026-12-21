import type { Metadata } from "next"

import { BookingDetailView } from "@/components/customer/bookings/BookingDetailView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Booking Details",
  description:
    "Follow your booking’s progress, review the package and event details, cancel a pending request or pay in full after completion.",
}

interface CustomerBookingDetailsPageProps {
  params: Promise<{ id: string }>
}

/** `/dashboard/customer/bookings/[id]` — details for one booking owned by the customer. */
export default async function CustomerBookingDetailsPage({
  params,
}: CustomerBookingDetailsPageProps) {
  const { id } = await params
  return <BookingDetailView bookingId={id} />
}
