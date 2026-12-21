import type { Metadata } from "next"

import { BookingsView } from "@/components/customer/bookings/BookingsView"
import { readCustomerSearchParam } from "@/lib/customer-format"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Bookings",
  description:
    "Search, filter and track every catering booking you have requested with CaterPro.",
}

interface CustomerBookingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** `/dashboard/customer/bookings` — all bookings owned by the signed-in customer. */
export default async function CustomerBookingsPage({
  searchParams,
}: CustomerBookingsPageProps) {
  const params = await searchParams
  const initialSearch = readCustomerSearchParam(params, "search")

  return <BookingsView initialSearch={initialSearch} />
}
