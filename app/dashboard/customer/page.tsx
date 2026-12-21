import type { Metadata } from "next"

import { OverviewView } from "@/components/customer/overview/OverviewView"

export const metadata: Metadata = {
  title: "Overview",
  description:
    "Your catering overview: bookings, pending requests, completed events and payments at a glance.",
}

/** `/dashboard/customer` — the signed-in customer's overview. */
export default function CustomerOverviewPage() {
  return <OverviewView />
}
